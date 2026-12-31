import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { getOrNull, rows } from '../../shared/learn.ts';
import { SERVICES, serviceById } from '../../shared/services.ts';

// Testimonials for any course or service: members submit, the owner approves,
// approved ones are public. Everything that writes goes through here so a
// member can never publish their own review or review something they do not own.
const APP_URL = 'https://freedomfoundry.vip';
const ADMIN_EMAIL = 'latricia@thebrandrevivalist.com';
const MAX_PER_RUN = 50;

const clean = (v, max) => String(v ?? '').trim().slice(0, max);

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { action } = body;
    const db = base44.asServiceRole.entities;

    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    const admin = user?.role === 'admin';
    const needUser = () => (!user ? Response.json({ error: 'Unauthorized' }, { status: 401 }) : null);
    const needAdmin = () => (!admin ? Response.json({ error: 'Forbidden' }, { status: 403 }) : null);

    // Which items this member may review.
    const reviewable = async () => {
      const [courses, ents, requests] = await Promise.all([
        db.LearnOffering.filter({ kind: 'course', status: 'published' }, 'sort_order', 100),
        db.LearnEntitlement.filter({ user_id: user.id, status: 'active' }, '-created_date', 200),
        db.ServiceRequestSubmission.filter({ created_by_id: user.id }, '-created_date', 50),
      ]);
      const owned = new Set(rows(ents).map((e) => e.offering_id));
      const list = rows(courses)
        .filter((o) => admin || owned.has(o.id))
        .map((o) => ({ type: 'course', id: o.id, title: o.title }));
      // Services are open to members who have worked with the team.
      if (admin || rows(requests).length) {
        list.push(...SERVICES.map((s) => ({ type: 'service', id: s.id, title: s.title })));
      }
      return list;
    };

    const titleFor = async (type, id) => {
      if (type === 'service') return serviceById(id)?.title || '';
      const offering = await getOrNull(db.LearnOffering, id);
      return offering?.title || '';
    };

    if (action === 'items') {
      const blocked = needUser();
      if (blocked) return blocked;
      const items = await reviewable();
      const mine = rows(await db.Testimonial.filter({ user_id: user.id }, '-created_date', 200));
      return Response.json({
        items,
        mine: mine.map((t) => ({ item_type: t.item_type, item_id: t.item_id, status: t.status, id: t.id })),
      });
    }

    if (action === 'mine') {
      const blocked = needUser();
      if (blocked) return blocked;
      const found = rows(await db.Testimonial.filter(
        { user_id: user.id, item_type: body.item_type, item_id: body.item_id }, '-created_date', 1,
      ))[0];
      return Response.json({ testimonial: found || null });
    }

    if (action === 'submit') {
      const blocked = needUser();
      if (blocked) return blocked;
      const itemType = body.item_type === 'service' ? 'service' : 'course';
      const itemId = clean(body.item_id, 100);
      const rating = Math.round(Number(body.rating) || 0);
      const text = clean(body.text, 4000);
      if (!itemId) return Response.json({ error: 'Choose what you are reviewing.' }, { status: 400 });
      if (rating < 1 || rating > 5) return Response.json({ error: 'Pick a star rating.' }, { status: 400 });
      if (text.length < 10) return Response.json({ error: 'Add a few words about your experience.' }, { status: 400 });

      const allowed = (await reviewable()).some((i) => i.type === itemType && i.id === itemId);
      if (!allowed) return Response.json({ error: 'You can only review a course or service you have access to.' }, { status: 403 });

      const itemTitle = await titleFor(itemType, itemId);
      if (!itemTitle) return Response.json({ error: 'Not found' }, { status: 404 });

      const existing = rows(await db.Testimonial.filter(
        { user_id: user.id, item_type: itemType, item_id: itemId }, '-created_date', 1,
      ))[0];
      if (existing && existing.status !== 'pending') {
        return Response.json({ error: 'You have already reviewed this. Thank you.' }, { status: 400 });
      }

      const fields = {
        display_name: clean(body.display_name, 120) || user.full_name || '',
        title_business: clean(body.title_business, 160),
        headshot_url: clean(body.headshot_url, 500),
        rating,
        text,
        item_title: itemTitle,
        public_permission: !!body.public_permission,
        status: 'pending',
      };

      const saved = existing
        ? await db.Testimonial.update(existing.id, {
            ...fields,
            original_text: existing.original_text || existing.text || text,
            edited_at: new Date().toISOString(),
          })
        : await db.Testimonial.create({
            ...fields,
            user_id: user.id,
            user_email: user.email,
            item_type: itemType,
            item_id: itemId,
            original_text: text,
            submitted_at: new Date().toISOString(),
          });

      if (!existing) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: ADMIN_EMAIL,
          subject: `New testimonial — ${itemTitle} (${rating}/5)`,
          body: [
            `${saved.display_name || user.full_name || user.email} (${user.email}) left a testimonial for ${itemTitle}.`,
            `Rating: ${rating} of 5`,
            `Public display: ${fields.public_permission ? 'yes' : 'no'}`,
            '',
            text,
            '',
            `Review it: ${APP_URL}/admin/testimonials`,
          ].join('\n'),
          category: 'transactional',
        }).catch((e) => console.error('testimonial notify failed:', e.message));
      }

      return Response.json({ testimonial: saved });
    }

    if (action === 'adminList') {
      const blocked = needAdmin();
      if (blocked) return blocked;
      const query = {};
      if (body.status && body.status !== 'all') query.status = body.status;
      if (body.item_type && body.item_type !== 'all') query.item_type = body.item_type;
      const list = rows(await db.Testimonial.filter(query, '-created_date', 300));
      const offerings = rows(await db.LearnOffering.filter({}, 'sort_order', 200))
        .map((o) => ({ id: o.id, title: o.title, type: 'course' }));
      const services = SERVICES.map((s) => ({ id: s.id, title: s.title, type: 'service' }));
      return Response.json({ testimonials: list, items: [...offerings, ...services] });
    }

    if (action === 'moderate') {
      const blocked = needAdmin();
      if (blocked) return blocked;
      const found = await getOrNull(db.Testimonial, body.id);
      if (!found) return Response.json({ error: 'Not found' }, { status: 404 });
      const change = {};
      if (['pending', 'approved', 'rejected'].includes(body.status)) change.status = body.status;
      if (typeof body.featured === 'boolean') change.featured = body.featured;
      if (typeof body.public_permission === 'boolean') change.public_permission = body.public_permission;
      if (typeof body.admin_note === 'string') change.admin_note = clean(body.admin_note, 1000);
      if (typeof body.text === 'string' && body.text.trim() && body.text !== found.text) {
        change.text = clean(body.text, 4000);
        change.original_text = found.original_text || found.text;
        change.edited_at = new Date().toISOString();
      }
      const saved = await db.Testimonial.update(found.id, change);
      return Response.json({ testimonial: saved });
    }

    // The reminder sweep: one nudge per member per item, never for someone who
    // already said something about it.
    if (action === 'runReminders') {
      const blocked = needAdmin();
      if (blocked) return blocked;
      const settings = rows(await db.TestimonialReminder.filter({ enabled: true }, '-created_date', 20));
      const offerings = rows(await db.LearnOffering.filter({}, 'sort_order', 200));
      const offeringById = Object.fromEntries(offerings.map((o) => [o.id, o]));
      let sent = 0;
      const skipped = [];

      for (const setting of settings) {
        if (sent >= MAX_PER_RUN) break;
        const delay = Number(setting.delay_days) || 7;
        const cutoff = new Date(Date.now() - delay * 86400000).toISOString();
        const itemType = setting.item_type === 'service' ? 'service' : 'course';
        const query: Record<string, any> = { created_date: { $lte: cutoff } };
        if (itemType === 'course') {
          query.status = 'active';
          if (setting.item_id) query.offering_id = setting.item_id;
        } else if (setting.item_id) {
          query.category_key = setting.item_id;
        }
        const source = itemType === 'course'
          ? rows(await db.LearnEntitlement.filter(query, '-created_date', 300))
          : rows(await db.ServiceRequestSubmission.filter({ ...query, status: 'completed' }, '-created_date', 100));

        for (const row of source) {
          if (sent >= MAX_PER_RUN) break;
          // Comped staff access never asks for a review.
          if (itemType === 'course' && row.source === 'admin') continue;
          const itemId = itemType === 'course' ? row.offering_id : setting.item_id;
          const itemTitle = itemType === 'course'
            ? (offeringById[row.offering_id]?.title || '')
            : (serviceById(itemId)?.title || setting.label || '');
          const userId = itemType === 'course' ? row.user_id : row.created_by_id;
          if (!userId || !itemTitle) continue;

          const [already, logged] = await Promise.all([
            db.Testimonial.filter({ user_id: userId, item_id: itemId }, '-created_date', 1),
            db.TestimonialReminderLog.filter({ user_id: userId, item_id: itemId }, '-created_date', 1),
          ]);
          if (rows(already).length || rows(logged).length) { skipped.push(`${userId}:${itemId}`); continue; }

          const started = itemType === 'course'
            ? await db.LearnProgress.count({ user_id: userId, offering_id: itemId })
            : 1;
          const variant = Number(started) > 0 ? 'review' : 'nudge';
          const email = itemType === 'course' ? row.user_email : '';
          const recipient = email || (await db.User.get(userId).catch(() => null))?.email;
          if (!recipient) { skipped.push(`${userId}:no_email`); continue; }

          const template = variant === 'review'
            ? (setting.review_template_name || 'TestimonialReminder')
            : (setting.nudge_template_name || 'TestimonialReminderNudge');

          await base44.asServiceRole.integrations.Core.SendEmail({
            to: recipient,
            template_name: template,
            ...(variant === 'review' && setting.subject ? { subject: setting.subject } : {}),
            variables: {
              first_name: (recipient.split('@')[0] || '').replace(/[._-]/g, ' '),
              item_title: itemTitle,
              course_url: `${APP_URL}/learn/${itemId}`,
              testimonial_url: `${APP_URL}/testimonials/new?item_type=${itemType}&item_id=${itemId}`,
            },
          }).catch((e) => console.error('reminder send failed:', e.message));

          await db.TestimonialReminderLog.create({
            user_id: userId, user_email: recipient, item_type: itemType, item_id: itemId,
            item_title: itemTitle, variant, sent_at: new Date().toISOString(),
          });
          sent += 1;
        }

        await db.TestimonialReminder.update(setting.id, { last_run_at: new Date().toISOString() });
      }

      return Response.json({ sent, skipped: skipped.length });
    }

    return Response.json({ error: 'Unknown request' }, { status: 400 });
  } catch (error) {
    if (error.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    console.error('testimonials error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}