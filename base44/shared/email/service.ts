import { Resend } from 'npm:resend@4.0.0';
import { renderTemplate } from './templates.ts';
import { resendApiKey, EMAIL_FROM, SUPPORT_FROM, ADMIN_INBOX } from './config.ts';
import { projectRequestSummary } from '../projectRequests.ts';

// ─────────────────────────────────────────────────────────────────────────────
// Reusable email service layer. Every send goes through sendTransactionalEmail,
// which renders the branded template, logs the attempt to EmailLog, sends via
// the Resend SDK, and records the Resend message id + status back on the log.
//
// `base44` is a Base44 SDK scope (usually `base44.asServiceRole`) used for
// logging. None of these functions throw — they return { ok, error, ... } so
// callers never break because an email failed.
// ─────────────────────────────────────────────────────────────────────────────

export async function sendTransactionalEmail(base44, options) {
  const {
    to,
    templateKey,
    templateData = {},
    from = '',
    replyTo = '',
    relatedEntity = '',
    relatedId = '',
    userId = '',
  } = options || {};

  const template = renderTemplate(templateKey, templateData);
  if (!template) return { ok: false, error: `Unknown email template: ${templateKey}` };
  const apiKey = resendApiKey();
  if (!apiKey) return { ok: false, error: 'Resend is not configured — set the RESEND_API_KEY secret.' };
  if (!to || !String(to).includes('@')) return { ok: false, error: 'A valid recipient email is required.' };

  let logId = '';
  try {
    const log = await base44.entities.EmailLog.create({
      to,
      subject: template.subject,
      template_key: templateKey,
      channel: 'resend',
      status: 'queued',
      payload: templateData,
      related_entity: relatedEntity,
      related_id: relatedId,
      user_id: userId,
    });
    logId = log?.id || '';
  } catch (error) {
    console.error(`email log create failed [${templateKey}]:`, error.message);
  }

  try {
    const resend = new Resend(apiKey);
    const params = {
      from: from || EMAIL_FROM(),
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    };
    if (replyTo) params.reply_to = replyTo;

    const { data, error } = await resend.emails.send(params);
    if (error) throw new Error(error.message || 'Resend rejected the send.');

    if (logId) {
      try {
        await base44.entities.EmailLog.update(logId, {
          status: 'sent',
          resend_message_id: data?.id || '',
          sent_at: new Date().toISOString(),
        });
      } catch (_) { /* log update is non-critical */ }
    }
    return { ok: true, messageId: data?.id || '', logId };
  } catch (error) {
    console.error(`resend send failed [${templateKey} -> ${to}]:`, error.message);
    if (logId) {
      try {
        await base44.entities.EmailLog.update(logId, {
          status: 'failed',
          error: error.message,
          last_event_at: new Date().toISOString(),
        });
      } catch (_) { /* non-critical */ }
    }
    return { ok: false, error: error.message, logId };
  }
}

// 1. Pending Ignite OS task reminder
export async function sendTaskReminderEmail(base44, { to, firstName, tasks, phase, relatedId = '', userId = '' }) {
  return sendTransactionalEmail(base44, {
    to,
    templateKey: 'ignite_task_reminder',
    templateData: { firstName, tasks, phase },
    relatedEntity: 'ignite_os',
    relatedId,
    userId,
  });
}

// 2. Personal Checklist due-date reminder
export async function sendChecklistReminderEmail(base44, { to, firstName, taskTitle, dueDate, overdue = false, relatedId = '', userId = '' }) {
  return sendTransactionalEmail(base44, {
    to,
    templateKey: 'checklist_reminder',
    templateData: { firstName, taskTitle, dueDate, overdue },
    relatedEntity: 'checklist_task',
    relatedId,
    userId,
  });
}

// 3. Quiz completion / archetype confirmation
export async function sendQuizResultEmail(base44, { to, firstName, primaryArchetype, secondaryArchetype, relatedId = '', userId = '' }) {
  return sendTransactionalEmail(base44, {
    to,
    templateKey: 'quiz_result',
    templateData: { firstName, primaryArchetype, secondaryArchetype },
    relatedEntity: 'persona_quiz_attempt',
    relatedId,
    userId,
  });
}

// 4. Internal admin alert
export async function sendAdminNotificationEmail(base44, { heading, message, context = [], relatedEntity = '', relatedId = '' }) {
  if (!resendApiKey()) return sendPlatformAdminEmail(base44, { heading, message, context, relatedEntity, relatedId });
  return sendTransactionalEmail(base44, {
    to: ADMIN_INBOX(),
    templateKey: 'admin_notification',
    templateData: { heading, message, context },
    relatedEntity,
    relatedId,
  });
}

// Platform mailer path — used when no Resend key is configured. Recipients must
// be registered app users, which the admin inbox and request submitters are.
async function sendPlatformEmail(base44, { to, templateKey, templateData = {}, relatedEntity = '', relatedId = '', userId = '' }) {
  const template = renderTemplate(templateKey, templateData);
  if (!template) return { ok: false, error: `Unknown email template: ${templateKey}` };
  if (!to || !String(to).includes('@')) return { ok: false, error: 'A valid recipient email is required.' };
  const log = await base44.entities.EmailLog.create({
    to, subject: template.subject, template_key: templateKey, channel: 'base44',
    status: 'queued', payload: templateData, related_entity: relatedEntity, related_id: relatedId, user_id: userId,
  }).catch((e) => { console.error(`email log create failed [${templateKey}]:`, e.message); return null; });
  try {
    await base44.integrations.Core.SendEmail({ to, subject: template.subject, body: template.html, from_name: 'Freedom Foundry', category: 'transactional' });
    if (log) await base44.entities.EmailLog.update(log.id, { status: 'sent', sent_at: new Date().toISOString() }).catch(() => {});
    return { ok: true, logId: log?.id || '' };
  } catch (error) {
    console.error(`platform send failed [${templateKey} -> ${to}]:`, error.message);
    if (log) await base44.entities.EmailLog.update(log.id, { status: 'failed', error: error.message }).catch(() => {});
    return { ok: false, error: error.message };
  }
}

async function sendPlatformAdminEmail(base44, { heading, message, context, relatedEntity, relatedId }) {
  return sendPlatformEmail(base44, {
    to: ADMIN_INBOX(),
    templateKey: 'admin_notification',
    templateData: { heading, message, context },
    relatedEntity,
    relatedId,
  });
}

// 6. Project request — a full copy to the owner and a receipt to the submitter.
// Both are keyed to the record so a retry never emails the same person twice.
export async function sendProjectRequestEmails(base44, record) {
  if (!record?.id) {
    const missing = { ok: false, error: 'The request record is missing.' };
    return { owner: missing, submitter: missing };
  }
  const summary = projectRequestSummary(record);
  const results = {};

  const ownerPrior = await base44.entities.EmailLog.filter({
    template_key: 'admin_notification', related_entity: 'service_request', related_id: record.id,
  }).catch(() => []);
  results.owner = (ownerPrior || []).length
    ? { ok: true, skipped: 'already sent' }
    : await sendAdminNotificationEmail(base44, {
      heading: `New project request${record.brand_name || record.company_name ? ` from ${record.brand_name || record.company_name}` : ''}`,
      message: record.notes || record.details?.message || '',
      context: summary,
      relatedEntity: 'service_request',
      relatedId: record.id,
    });

  const to = String(record.contact_email || '').trim();
  const receiptPrior = await base44.entities.EmailLog.filter({
    template_key: 'project_request_received', related_entity: 'service_request', related_id: record.id,
  }).catch(() => []);
  if (!to) {
    results.submitter = { ok: false, error: 'The request has no email address.' };
  } else if ((receiptPrior || []).length) {
    results.submitter = { ok: true, skipped: 'already sent' };
  } else {
    const receipt = {
      to,
      templateKey: 'project_request_received',
      templateData: { name: record.contact_name || '', brand: record.brand_name || record.company_name || '', summary },
      relatedEntity: 'service_request',
      relatedId: record.id,
      userId: record.user_id || '',
    };
    results.submitter = resendApiKey()
      ? await sendTransactionalEmail(base44, receipt)
      : await sendPlatformEmail(base44, receipt);
  }

  if (!results.owner?.ok) console.error('project request owner email failed:', results.owner?.error);
  if (!results.submitter?.ok) console.error('project request receipt failed:', results.submitter?.error);
  return results;
}

// 7. Project request conversation — a note from the team to the client.
export async function sendRequestUpdateEmail(base44, { record, subject, body }) {
  const to = String(record?.contact_email || '').trim();
  if (!to) return { ok: false, error: 'The request has no email address.' };
  const options = {
    to,
    templateKey: 'project_request_update',
    templateData: { name: record.contact_name || '', brand: record.brand_name || record.company_name || '', subject, body },
    relatedEntity: 'service_request',
    relatedId: record.id,
    userId: record.user_id || '',
    replyTo: ADMIN_INBOX(),
  };
  return resendApiKey() ? sendTransactionalEmail(base44, options) : sendPlatformEmail(base44, options);
}

// 8. Project request declined — one polite notice per request, with the reason when given.
export async function sendRequestDeclinedEmail(base44, { record, reason }) {
  const to = String(record?.contact_email || '').trim();
  if (!to) return { ok: false, error: 'The request has no email address.' };
  const prior = await base44.entities.EmailLog.filter({
    template_key: 'project_request_declined', related_entity: 'service_request', related_id: record.id,
  }).catch(() => []);
  if ((prior || []).length) return { ok: true, skipped: 'already sent' };
  const options = {
    to,
    templateKey: 'project_request_declined',
    templateData: {
      name: record.contact_name || '',
      brand: record.brand_name || record.company_name || '',
      reason: reason || '',
      subject: `RE: ${record.brand_name || record.company_name || record.contact_name || 'your'} project request`,
    },
    relatedEntity: 'service_request',
    relatedId: record.id,
    userId: record.user_id || '',
    replyTo: ADMIN_INBOX(),
  };
  const result = resendApiKey() ? await sendTransactionalEmail(base44, options) : await sendPlatformEmail(base44, options);
  if (!result.ok) console.error('project request decline email failed:', result.error);
  return result;
}

// 9. A client replied in the portal thread — notify the owner, reply-to the client.
export async function sendClientReplyNotification(base44, { record, message }) {
  const options = {
    to: ADMIN_INBOX(),
    templateKey: 'admin_notification',
    templateData: {
      heading: `Reply from ${record.contact_name || 'a client'} on their project request`,
      message: message?.body || '',
      context: projectRequestSummary(record).slice(0, 6),
    },
    relatedEntity: 'service_request',
    relatedId: record.id,
    replyTo: record.contact_email || '',
  };
  const result = resendApiKey() ? await sendTransactionalEmail(base44, options) : await sendPlatformEmail(base44, options);
  if (!result.ok) console.error('client reply notification failed:', result.error);
  return result;
}

// 5. Support acknowledgment / auto-response (sends from the support inbox)
export async function sendSupportAutoReplyEmail(base44, { to, senderName, originalSubject }) {
  return sendTransactionalEmail(base44, {
    to,
    from: SUPPORT_FROM(),
    templateKey: 'support_auto_reply',
    templateData: { senderName, originalSubject },
    relatedEntity: 'inbound_email',
  });
}