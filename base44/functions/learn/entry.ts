import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import Stripe from 'npm:stripe@17.0.0';
import { secrets } from 'base44:runtime';
import { claimGifts, effectivePrice, getOrNull, hasAccess, isPaid, rows } from '../../shared/learn.ts';

// Learner API for the Academy. Course and book content is only ever read here,
// after the signed-in member's access has been checked.
const SIGN_SECONDS = 7200;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { action, offering_id, lesson_id } = body;
    const db = base44.asServiceRole.entities;

    // What a course's public sales page may show before anyone signs in.
    const publicCard = (o) => ({
      id: o.id, title: o.title, subtitle: o.subtitle || '', currency: o.currency || 'usd',
      price_cents: effectivePrice(o), regular_price_cents: o.price_cents || 0,
      launch_price_cents: o.launch_price_cents || 0, launch_ends_at: o.launch_ends_at || '',
      thumbnail_url: o.thumbnail_url || '',
      sales_video_url: o.sales_video_url || '', portal_preview_url: o.portal_preview_url || '',
      guarantee: {
        enabled: !!o.guarantee_enabled,
        days: o.guarantee_days || 30,
        exercise_count: o.guarantee_exercise_count || (o.guarantee_exercise_ids || []).length,
        workthrough_days: o.guarantee_workthrough_days || 5,
      },
    });

    if (action === 'sales') {
      const slug = String(body.slug || '').trim();
      if (!slug) return Response.json({ error: 'slug is required' }, { status: 400 });
      const found = rows(await db.LearnOffering.filter({ public_slug: slug, status: 'published' }, '-created_date', 1));
      if (!found[0]) return Response.json({ error: 'Not found' }, { status: 404 });
      // Only the owner sees the empty slots for media that has not been added yet.
      const viewer = await base44.auth.me().catch(() => null);
      const quotes = rows(await db.LearnTestimonial.filter({ offering_id: found[0].id }, 'sort_order', 100))
        .filter((t) => (t.quote || '').trim())
        .map((t) => ({
          id: t.id, quote: t.quote, name: t.name || '', photo_url: t.photo_url || '',
          video_url: t.video_url || '', free_access: !!t.free_access,
        }));
      return Response.json({
        offering: { ...publicCard(found[0]), can_edit: viewer?.role === 'admin' },
        testimonials: quotes,
      });
    }

    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    // A gift held for this address turns into access on first sign-in.
    await claimGifts(db, user);
    const admin = user.role === 'admin';
    const live = (r) => (admin ? r.status !== 'archived' : r.status === 'published');

    const sign = async (uri) =>
      uri ? (await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: SIGN_SECONDS })).signed_url : '';
    const media = async (url, uri) => ({ url: uri ? '' : (url || ''), src: await sign(uri) });
    const resources = (list) =>
      Promise.all((list || []).filter((r) => r && (r.url || r.file_uri)).map(async (r) => ({
        title: r.title || r.file_name || 'Resource',
        kind: r.file_uri ? 'file' : 'link',
        url: r.file_uri ? await sign(r.file_uri) : r.url,
      })));
    const card = (o, access) => ({
      id: o.id, kind: o.kind, title: o.title, subtitle: o.subtitle || '', author: o.author || '',
      thumbnail_url: o.thumbnail_url || '', is_free: !isPaid(o), price_cents: effectivePrice(o),
      regular_price_cents: o.price_cents || 0, launch_price_cents: o.launch_price_cents || 0,
      launch_ends_at: o.launch_ends_at || '',
      currency: o.currency || 'usd', status: o.status, has_access: access, resource_type: o.resource_type || '',
      guarantee_enabled: !!o.guarantee_enabled, guarantee_days: o.guarantee_days || 30,
      guarantee_exercise_count: o.guarantee_exercise_count || (o.guarantee_exercise_ids || []).length,
      guarantee_workthrough_days: o.guarantee_workthrough_days || 5,
      refund_contact_email: o.refund_contact_email || '',
    });
    // Free standalone resources are open to every signed-in member once published.
    const open = (o) => o.kind === 'resource' && !isPaid(o) && o.status === 'published';

    if (action === 'catalog') {
      const [published, ents, progress] = await Promise.all([
        db.LearnOffering.filter({ status: 'published' }, 'sort_order', 200),
        db.LearnEntitlement.filter({ user_id: user.id, status: 'active' }, '-created_date', 500),
        db.LearnProgress.aggregate({ query: { user_id: user.id }, groupBy: 'offering_id' }),
      ]);
      const owned = new Set(rows(ents).map((e) => e.offering_id));
      const list = rows(published);
      const missing = [...owned].filter((id) => !list.some((o) => o.id === id));
      if (missing.length) list.push(...rows(await db.LearnOffering.filter({ id: { $in: missing }, status: 'archived' })));
      const ids = list.map((o) => o.id);
      const counts = ids.length
        ? await db.LearnLesson.aggregate({ query: { offering_id: { $in: ids }, status: 'published' }, groupBy: 'offering_id' })
        : { rows: [] };
      const lessonCount = Object.fromEntries((counts.rows || []).map((r) => [r.offering_id, r.count]));
      const doneCount = Object.fromEntries((progress.rows || []).map((r) => [r.offering_id, r.count]));
      return Response.json({
        offerings: list.map((o) => ({
          ...card(o, admin || owned.has(o.id) || open(o)),
          lesson_count: lessonCount[o.id] || 0,
          completed_count: Math.min(doneCount[o.id] || 0, lessonCount[o.id] || 0),
        })),
      });
    }

    // The guarantee: what each purchased course allows this member right now.
    if (action === 'guarantee') {
      const ents = rows(await db.LearnEntitlement.filter({ user_id: user.id, status: 'active' }, '-created_date', 200))
        .filter((e) => e.source === 'purchase' || (e.amount_paid_cents || 0) > 0);
      const ids = [...new Set(ents.map((e) => e.offering_id))];
      if (!ids.length) return Response.json({ courses: [] });
      const [offerings, requests, books] = await Promise.all([
        db.LearnOffering.filter({ id: { $in: ids } }),
        db.LearnRefundRequest.filter({ user_id: user.id }, '-created_date', 200),
        db.LearnModuleWorkbook.filter({ user_id: user.id }, '-created_date', 200),
      ]);
      const now = Date.now();
      const courses = rows(offerings).map((o) => {
        const ent = ents.find((e) => e.offering_id === o.id) || {};
        const purchased = ent.paid_at || ent.created_date || '';
        const days = o.guarantee_days || 30;
        const purchasedAt = purchased ? Date.parse(purchased) : NaN;
        const windowEnd = Number.isFinite(purchasedAt) ? purchasedAt + days * 86400000 : NaN;
        const within = Number.isFinite(windowEnd) && now <= windowEnd;
        const required = (o.guarantee_exercise_ids || []).filter(Boolean);
        const answers = rows(books)
          .filter((b) => b.offering_id === o.id)
          .reduce((all, b) => ({ ...all, ...(b.answers || {}) }), {});
        const done = required.filter((k) => {
          const v = answers[k];
          return typeof v === 'string' ? v.trim().length > 0 : v === true;
        }).length;
        const request = rows(requests).find((r) => r.offering_id === o.id) || null;
        const workthroughEnds = request?.workthrough_ends_at ? Date.parse(request.workthrough_ends_at) : NaN;
        const workthroughActive = request?.status === 'workthrough' && Number.isFinite(workthroughEnds) && workthroughEnds > now;
        const exercisesComplete = required.length > 0 && done === required.length;
        const terminal = !!request && ['requested', 'approved', 'declined', 'refunded'].includes(request.status);
        const refundOpen = !!o.guarantee_enabled && within && required.length > 0 && !terminal
          && (request?.status === 'workthrough' ? exercisesComplete || workthroughActive : true);
        return {
          id: o.id, title: o.title, kind: o.kind, currency: o.currency || 'usd',
          guarantee_enabled: !!o.guarantee_enabled,
          days, workthrough_days: o.guarantee_workthrough_days || 5,
          exercise_count: o.guarantee_exercise_count || required.length,
          refund_contact_email: o.refund_contact_email || '',
          purchased_at: purchased,
          window_ends_at: Number.isFinite(windowEnd) ? new Date(windowEnd).toISOString() : '',
          within_window: within,
          required_count: required.length, completed_count: done, exercises_complete: exercisesComplete,
          workthrough_active: workthroughActive,
          request: request ? {
            status: request.status, requested_at: request.requested_at || '',
            workthrough_ends_at: request.workthrough_ends_at || '',
          } : null,
          refund_open: refundOpen,
        };
      });
      return Response.json({ courses });
    }

    // Asking for a refund: the exercises are checked here, never on the page.
    if (action === 'requestRefund') {
      if (!offering_id) return Response.json({ error: 'offering_id is required' }, { status: 400 });
      const offering = await getOrNull(db.LearnOffering, offering_id);
      if (!offering) return Response.json({ error: 'Not found' }, { status: 404 });
      if (!offering.guarantee_enabled) return Response.json({ error: 'This course does not offer the guarantee.' }, { status: 400 });
      const ent = rows(await db.LearnEntitlement.filter({ offering_id, user_id: user.id, status: 'active' }, '-created_date', 5))
        .find((e) => e.source === 'purchase' || (e.amount_paid_cents || 0) > 0);
      if (!ent) return Response.json({ error: 'This course is not a purchase on your account.' }, { status: 400 });

      const days = offering.guarantee_days || 30;
      const purchased = ent.paid_at || ent.created_date || '';
      const purchasedAt = purchased ? Date.parse(purchased) : NaN;
      if (!Number.isFinite(purchasedAt) || Date.now() > purchasedAt + days * 86400000) {
        return Response.json({ error: `The ${days}-day window for this course has closed.` }, { status: 400 });
      }
      const required = (offering.guarantee_exercise_ids || []).filter(Boolean);
      if (!required.length) return Response.json({ error: 'The guarantee is not set up for this course yet.' }, { status: 400 });

      const books = rows(await db.LearnModuleWorkbook.filter({ user_id: user.id, offering_id }, '-created_date', 50));
      const answers = books.reduce((all, b) => ({ ...all, ...(b.answers || {}) }), {});
      const done = required.filter((k) => {
        const v = answers[k];
        return typeof v === 'string' ? v.trim().length > 0 : v === true;
      }).length;
      const existing = rows(await db.LearnRefundRequest.filter({ user_id: user.id, offering_id }, '-created_date', 5))[0] || null;
      if (existing && ['requested', 'approved', 'declined', 'refunded'].includes(existing.status)) {
        return Response.json({ error: 'You have already asked for a refund on this course.' }, { status: 400 });
      }
      const base = {
        offering_id, offering_title: offering.title, user_id: user.id, user_email: user.email,
        user_name: user.full_name || '', purchased_at: purchased,
        required_exercises: offering.guarantee_exercise_count || required.length, completed_exercises: done,
      };

      if (done < required.length) {
        const wd = offering.guarantee_workthrough_days || 5;
        const endsAt = existing?.workthrough_ends_at ? Date.parse(existing.workthrough_ends_at) : NaN;
        if (Number.isFinite(endsAt) && endsAt > Date.now()) {
          return Response.json({ status: 'workthrough', workthrough_ends_at: existing.workthrough_ends_at, message: `Finish the remaining exercises before your ${wd}-day window closes.` });
        }
        if (existing) return Response.json({ error: `Your ${wd}-day work-through window for this course has already been used.` }, { status: 400 });
        const started = new Date();
        const ends = new Date(started.getTime() + wd * 86400000);
        await db.LearnRefundRequest.create({
          ...base, status: 'workthrough', reason: body.reason || '',
          workthrough_started_at: started.toISOString(), workthrough_ends_at: ends.toISOString(),
        });
        return Response.json({ status: 'workthrough', workthrough_ends_at: ends.toISOString() });
      }

      const record = {
        ...base, status: 'requested', reason: body.reason || '', requested_at: new Date().toISOString(),
        workthrough_started_at: existing?.workthrough_started_at || '',
        workthrough_ends_at: existing?.workthrough_ends_at || '',
      };
      const saved = existing
        ? await db.LearnRefundRequest.update(existing.id, record)
        : await db.LearnRefundRequest.create(record);

      const to = offering.refund_contact_email;
      if (to) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to,
          subject: `Refund request — ${offering.title}`,
          body: [
            `${user.full_name || user.email} (${user.email}) has asked for a refund on ${offering.title}.`,
            `Purchased: ${purchased ? new Date(purchased).toDateString() : 'unknown'}`,
            `Guarantee: ${days} days from purchase`,
            `Exercises completed: ${done} of ${offering.guarantee_exercise_count || required.length}`,
            body.reason ? `Reason given: ${body.reason}` : '',
          ].filter(Boolean).join('\n'),
        }).catch((e) => console.error('refund email failed:', e.message));
      }
      return Response.json({ status: 'requested', request: saved });
    }

    if (!offering_id) return Response.json({ error: 'offering_id is required' }, { status: 400 });
    const offering = await getOrNull(db.LearnOffering, offering_id);
    const access = offering ? (open(offering) || await hasAccess(db, user, offering_id)) : false;
    // Archived offerings stay readable for the people who already own them.
    if (!offering || !(live(offering) || (offering.status === 'archived' && access))) {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    if (action === 'offering') {
      const [mods, lessons, done] = await Promise.all([
        db.LearnModule.filter({ offering_id }, 'sort_order', 500),
        db.LearnLesson.filter({ offering_id }, 'sort_order', 1000),
        db.LearnProgress.filter({ user_id: user.id, offering_id }, '-created_date', 1000),
      ]);
      const doneIds = new Set(rows(done).map((p) => p.lesson_id));
      const shape = (l) => ({
        id: l.id, title: l.title, status: l.status,
        has_video: !!(l.video_url || l.video_file_uri), has_audio: !!(l.audio_url || l.audio_file_uri),
        has_worksheet: !!(l.worksheet?.questions || []).length, completed: doneIds.has(l.id),
        coming_soon: !!l.coming_soon,
      });
      const visible = rows(lessons).filter(live);
      const groups = [
        { id: '', title: '', description: '', lessons: visible.filter((l) => !l.module_id).map(shape) },
        ...rows(mods).filter(live).map((m) => ({
          id: m.id, title: m.title, description: m.description || '', status: m.status,
          lessons: visible.filter((l) => l.module_id === m.id).map(shape),
        })),
      ].filter((g) => g.lessons.length);
      return Response.json({
        offering: {
          ...card(offering, access),
          description: offering.description || '',
          purchasable: offering.status === 'published',
          link_url: access ? (offering.link_url || '') : '',
          video: await media(offering.video_url, offering.video_file_uri),
          embed_code: access ? (offering.embed_code || '') : '',
          resources: access ? await resources(offering.resources) : [],
        },
        groups,
      });
    }

    if (action === 'enroll') {
      if (offering.status !== 'published' || isPaid(offering)) return Response.json({ error: 'This is not a free offering.' }, { status: 400 });
      if (!access) {
        await db.LearnEntitlement.create({ offering_id, user_id: user.id, user_email: user.email, status: 'active', source: 'free' });
      }
      return Response.json({ has_access: true });
    }

    if (action === 'checkout') {
      // Only a real purchase blocks a second one. Staff and free access still
      // reach Stripe, so the live checkout can be tested from any account.
      const owned = rows(await db.LearnEntitlement.filter({ offering_id, user_id: user.id, status: 'active' }, '-created_date', 20))
        .some((e) => e.source === 'purchase');
      if (owned) return Response.json({ has_access: true });
      // The price charged is decided here, at checkout, not by whatever the page showed.
      const amount = effectivePrice(offering);
      if (offering.status !== 'published' || !isPaid(offering) || amount < 50 || !offering.stripe_product_id) {
        return Response.json({ error: 'This offering is not available for purchase yet.' }, { status: 400 });
      }
      const origin = req.headers.get('X-Base44-App-Url');
      if (!origin) return Response.json({ error: 'Checkout is unavailable right now.' }, { status: 500 });
      const base = origin.replace(/\/$/, '');
      // The account uses Managed Payments, which needs a current API version.
      const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'), { apiVersion: '2025-10-29.clover' as any });
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [{
          quantity: 1,
          price_data: { currency: offering.currency || 'usd', product: offering.stripe_product_id, unit_amount: amount },
        }],
        customer_email: user.email,
        client_reference_id: user.id,
        success_url: `${base}/learn/${offering_id}?purchase=success`,
        cancel_url: `${base}/learn/${offering_id}`,
        metadata: {
          base44_app_id: secrets.get('BASE44_APP_ID'),
          payment_type: 'learn_offering',
          learn_offering_id: offering_id,
          learn_user_id: user.id,
        },
      });
      await db.LearnEntitlement.create({
        offering_id, user_id: user.id, user_email: user.email, status: 'pending', source: 'purchase',
        stripe_session_id: session.id, expected_amount_cents: amount, currency: offering.currency || 'usd',
      });
      console.log(`Academy checkout created: ${session.id} for offering ${offering_id} at ${amount}`);
      return Response.json({ url: session.url, amount_cents: amount });
    }

    // Everything below reads or writes lesson content, so access is required.
    if (!access) return Response.json({ error: 'You do not have access to this yet.' }, { status: 403 });

    // A module's workbook: one private answer set per member per module.
    if (action === 'moduleWorkbook' || action === 'saveModuleAnswers') {
      const moduleId = body.module_id;
      if (!moduleId) return Response.json({ error: 'module_id is required' }, { status: 400 });
      const mod = await getOrNull(db.LearnModule, moduleId);
      if (!mod || mod.offering_id !== offering_id || !live(mod)) return Response.json({ error: 'Not found' }, { status: 404 });
      const existing = rows(await db.LearnModuleWorkbook.filter({ user_id: user.id, module_id: moduleId }, '-created_date', 1))[0];
      if (action === 'moduleWorkbook') return Response.json({ answers: existing?.answers || {} });
      const answers = body.answers && typeof body.answers === 'object' && !Array.isArray(body.answers) ? body.answers : {};
      if (JSON.stringify(answers).length > 60000) return Response.json({ error: 'That is too much to save at once.' }, { status: 413 });
      if (existing) await db.LearnModuleWorkbook.update(existing.id, { answers });
      else await db.LearnModuleWorkbook.create({ user_id: user.id, offering_id, module_id: moduleId, answers });
      return Response.json({ saved: true });
    }

    if (!lesson_id) return Response.json({ error: 'lesson_id is required' }, { status: 400 });
    const lesson = await getOrNull(db.LearnLesson, lesson_id);
    if (!lesson || lesson.offering_id !== offering_id || !live(lesson)) return Response.json({ error: 'Not found' }, { status: 404 });

    if (action === 'lesson') {
      const [mod, done, saved] = await Promise.all([
        lesson.module_id ? getOrNull(db.LearnModule, lesson.module_id) : null,
        db.LearnProgress.filter({ user_id: user.id, lesson_id }, '-created_date', 1),
        db.LearnWorksheetAnswer.filter({ user_id: user.id, lesson_id }, '-created_date', 1),
      ]);
      if (mod && !live(mod)) return Response.json({ error: 'Not found' }, { status: 404 });
      const questions = (lesson.worksheet?.questions || []).filter((q) => q.id && q.label);
      return Response.json({
        lesson: {
          id: lesson.id, title: lesson.title, subtitle: lesson.subtitle || '', body: lesson.body || '',
          transcript: [lesson.transcript, lesson.transcript_part2].filter(Boolean).join('\n\n'),
          coming_soon: !!lesson.coming_soon,
          status: lesson.status, module_title: mod?.title || '', module_id: lesson.module_id || '',
          video: await media(lesson.video_url, lesson.video_file_uri),
          audio: await media(lesson.audio_url, lesson.audio_file_uri),
          poster: lesson.thumbnail_url || '',
          embed_code: lesson.embed_code || '',
          resources: await resources(lesson.resources),
          module_references: mod?.references || '',
          module_recommended: mod?.recommended_resources || '',
          module_resources: mod ? await resources(mod.resources) : [],
          worksheet: questions.length ? { ...lesson.worksheet, questions } : null,
          answers: rows(saved)[0]?.answers || {},
          completed: rows(done).length > 0,
        },
      });
    }

    if (action === 'complete') {
      const existing = rows(await db.LearnProgress.filter({ user_id: user.id, lesson_id }, '-created_date', 5));
      if (body.completed && !existing.length) await db.LearnProgress.create({ user_id: user.id, offering_id, lesson_id });
      if (!body.completed && existing.length) await db.LearnProgress.deleteMany({ user_id: user.id, lesson_id });
      return Response.json({ completed: !!body.completed });
    }

    if (action === 'saveAnswers') {
      const allowed = new Set((lesson.worksheet?.questions || []).map((q) => q.id));
      const answers = Object.fromEntries(
        Object.entries(body.answers || {})
          .filter(([k, v]) => allowed.has(k) && typeof v === 'string')
          .map(([k, v]) => [k, v.slice(0, 8000)]),
      );
      const existing = rows(await db.LearnWorksheetAnswer.filter({ user_id: user.id, lesson_id }, '-created_date', 1))[0];
      if (existing) await db.LearnWorksheetAnswer.update(existing.id, { answers });
      else await db.LearnWorksheetAnswer.create({ user_id: user.id, offering_id, lesson_id, answers });
      return Response.json({ saved: true });
    }

    return Response.json({ error: 'Unknown request' }, { status: 400 });
  } catch (error) {
    console.error('learn error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}