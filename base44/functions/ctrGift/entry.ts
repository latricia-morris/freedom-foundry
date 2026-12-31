import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { rows } from '../../shared/learn.ts';

// The Command the Room gift run: hold the course for each registrant's email,
// then send one on-brand email. Nothing goes to the list until it is asked for.
const APP_URL = 'https://freedomfoundry.vip';

const giftVariables = (firstName) => ({
  first_name: firstName || 'there',
  course_url: `${APP_URL}/learn`,
  testimonial_url: `${APP_URL}/testimonials/new?item_type=course`,
  login_url: `${APP_URL}/login`,
});

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { action } = body;
    const db = base44.asServiceRole.entities;
    const batch = String(body.batch || 'command-the-room-webinar');

    const sendGift = async (to, firstName) =>
      base44.asServiceRole.integrations.Core.SendEmail({
        to,
        template_name: 'CommandTheRoomGift',
        category: 'transactional',
        variables: giftVariables(firstName),
      });

    if (action === 'status') {
      const gifts = rows(await db.GiftEnrollment.filter({ batch }, '-created_date', 500));
      return Response.json({
        gifts,
        total: gifts.length,
        claimed: gifts.filter((g) => g.status === 'claimed').length,
        emailed: gifts.filter((g) => g.email_sent_at).length,
      });
    }

    if (action === 'grant') {
      const offeringId = String(body.offering_id || '');
      const contacts = Array.isArray(body.contacts) ? body.contacts : [];
      if (!offeringId || !contacts.length) return Response.json({ error: 'offering_id and contacts are required' }, { status: 400 });

      const offering = await db.LearnOffering.get(offeringId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
      if (!offering) return Response.json({ error: 'Not found' }, { status: 404 });

      const cleaned = contacts
        .map((c) => ({
          email: String(c.email || '').toLowerCase().trim(),
          first_name: String(c.first_name || '').trim(),
          last_name: String(c.last_name || '').trim(),
        }))
        .filter((c) => c.email);

      const existing = rows(await db.GiftEnrollment.filter(
        { offering_id: offeringId, email: { $in: cleaned.map((c) => c.email) } }, '-created_date', 500,
      ));
      const held = new Set(existing.map((g) => g.email));

      const added = [];
      const skipped = [];
      const errors = [];

      for (const contact of cleaned) {
        try {
          if (held.has(contact.email)) { skipped.push({ email: contact.email, reason: 'already on the gift list' }); continue; }
          const found = rows(await db.User.filter({ email: contact.email }, '-created_date', 1))[0];

          if (found) {
            const owned = rows(await db.LearnEntitlement.filter(
              { offering_id: offeringId, user_id: found.id }, '-created_date', 1,
            ));
            if (owned.length) { skipped.push({ email: contact.email, reason: 'already has access' }); continue; }
            await db.LearnEntitlement.create({
              offering_id: offeringId, user_id: found.id, user_email: found.email,
              status: 'active', source: 'gift', amount_paid_cents: 0,
              paid_at: new Date().toISOString(), gift_batch: batch,
            });
            await db.GiftEnrollment.create({
              offering_id: offeringId, offering_title: offering.title, email: contact.email,
              first_name: contact.first_name, last_name: contact.last_name, batch,
              status: 'claimed', user_id: found.id, claimed_at: new Date().toISOString(),
            });
            added.push({ email: contact.email, account: 'existing', access: 'granted' });
          } else {
            // No account yet: the gift waits on this exact address and activates
            // the moment they sign up with it.
            await db.GiftEnrollment.create({
              offering_id: offeringId, offering_title: offering.title, email: contact.email,
              first_name: contact.first_name, last_name: contact.last_name, batch, status: 'pending',
            });
            added.push({ email: contact.email, account: 'none', access: 'waiting on sign-in' });
          }
        } catch (e) {
          errors.push({ email: contact.email, error: e.message });
        }
      }

      return Response.json({ added: added.length, skipped: skipped.length, errors, detail: { added, skipped } });
    }

    if (action === 'test') {
      const to = body.to || user.email;
      await sendGift(to, user.full_name || 'LaTricia');
      return Response.json({ sent: true, to });
    }

    if (action === 'send') {
      const pending = rows(await db.GiftEnrollment.filter({ batch }, '-created_date', 500))
        .filter((g) => !g.email_sent_at);
      let sent = 0;
      const errors = [];
      for (const gift of pending) {
        try {
          await sendGift(gift.email, gift.first_name);
          await db.GiftEnrollment.update(gift.id, { email_sent_at: new Date().toISOString() });
          sent += 1;
        } catch (e) {
          errors.push({ email: gift.email, error: e.message });
        }
      }
      return Response.json({ sent, remaining: pending.length - sent, errors });
    }

    return Response.json({ error: 'Unknown request' }, { status: 400 });
  } catch (error) {
    if (error.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    console.error('ctrGift error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}