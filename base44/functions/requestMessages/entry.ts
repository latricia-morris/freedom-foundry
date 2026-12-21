import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { requestSubject } from '../../shared/projectRequests.ts';
import { sendRequestUpdateEmail, sendClientReplyNotification } from '../../shared/email/service.ts';

// The two-way conversation on a project request. The client who owns the
// request and the agency team both read and post; each side's post emails the
// other, and a client reply lands in the owner's inbox.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Please sign in.' }, { status: 401 });
    const body = await req.json();
    const submissionId = String(body.submission_id || '');
    if (!submissionId) return Response.json({ error: 'A request is required.' }, { status: 400 });

    const record = await base44.asServiceRole.entities.ServiceRequestSubmission.get(submissionId);
    if (!record) return Response.json({ error: 'That request could not be found.' }, { status: 404 });
    const isAdmin = user.role === 'admin';
    const isOwner = record.user_id === user.id || record.created_by_id === user.id;
    if (!isAdmin && !isOwner) return Response.json({ error: 'This request belongs to another account.' }, { status: 403 });

    if (body.action === 'post') {
      const text = String(body.body || '').trim();
      if (!/[\p{L}\p{N}]/u.test(text)) return Response.json({ error: 'Write a message before sending.' }, { status: 400 });
      const subject = String(body.subject || '').trim() || requestSubject(record);
      const message = await base44.asServiceRole.entities.RequestMessage.create({
        submission_id: record.id,
        user_id: record.user_id || record.created_by_id || '',
        agency_client_id: record.agency_client_id || '',
        author_role: isAdmin ? 'agency' : 'client',
        author_name: isAdmin ? (user.full_name || 'Freedom Foundry team') : (record.contact_name || user.full_name || ''),
        author_email: user.email || '',
        subject,
        body: text.slice(0, 6000),
      });

      const notification = isAdmin
        ? await sendRequestUpdateEmail(base44.asServiceRole, { record, subject, body: text })
          .catch((error) => ({ ok: false, error: error.message }))
        : await sendClientReplyNotification(base44.asServiceRole, { record, message })
          .catch((error) => ({ ok: false, error: error.message }));

      return Response.json({ message, notification });
    }

    const page = await base44.asServiceRole.entities.RequestMessage.filter(
      { submission_id: record.id },
      { sort: 'created_date', limit: 100 },
    );
    return Response.json({ messages: page.items, admin: isAdmin });
  } catch (error) {
    console.error('requestMessages:', error.message);
    return Response.json({ error: 'The conversation could not be loaded. Please try again.' }, { status: 500 });
  }
}