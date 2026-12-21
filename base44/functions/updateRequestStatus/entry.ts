import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { STATUSES, requestSubject } from '../../shared/projectRequests.ts';
import { sendRequestDeclinedEmail } from '../../shared/email/service.ts';

// Moves a request through its lifecycle. Declining it sends the client one
// polite notice (with the team's brief reason, when given) and records the
// decision in the request's conversation.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Please sign in.' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Only the agency team can change a request status.' }, { status: 403 });
    const body = await req.json();
    if (!body.id) return Response.json({ error: 'A request is required.' }, { status: 400 });
    const status = String(body.status || '');
    if (!STATUSES.some((item) => item.value === status)) return Response.json({ error: 'Choose a valid status.' }, { status: 400 });

    const record = await base44.asServiceRole.entities.ServiceRequestSubmission.get(body.id);
    if (!record) return Response.json({ error: 'That request could not be found.' }, { status: 404 });
    const reason = status === 'declined'
      ? String(body.decline_reason || '').trim().slice(0, 800)
      : String(record.decline_reason || '');

    const updated = await base44.asServiceRole.entities.ServiceRequestSubmission.update(record.id, {
      status,
      decline_reason: reason,
      status_updated_at: new Date().toISOString(),
    });

    let decline = null;
    if (status === 'declined' && record.status !== 'declined') {
      await base44.asServiceRole.entities.RequestMessage.create({
        submission_id: record.id,
        user_id: record.user_id || record.created_by_id || '',
        agency_client_id: record.agency_client_id || '',
        author_role: 'agency',
        author_name: 'Freedom Foundry team',
        author_email: '',
        subject: requestSubject(record),
        body: `We are not able to take this project on right now.${reason ? ` ${reason}` : ''} Thank you for thinking of us for this work.`,
      }).catch((error) => console.error('updateRequestStatus decline message:', error.message));
      decline = await sendRequestDeclinedEmail(base44.asServiceRole, { record: updated, reason })
        .catch((error) => ({ ok: false, error: error.message }));
    }

    return Response.json({ record: updated, decline });
  } catch (error) {
    console.error('updateRequestStatus:', error.message);
    return Response.json({ error: 'The status could not be saved. Please try again.' }, { status: 500 });
  }
}