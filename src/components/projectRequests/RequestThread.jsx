import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { requestSubject } from '@/lib/requestStatus';

/** The two-way conversation on one project request. */
export default function RequestThread({ row, admin = false }) {
  const queryClient = useQueryClient();
  const [subject, setSubject] = useState(requestSubject(row));
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const key = ['request-messages', row.id];
  const thread = useQuery({
    queryKey: key,
    queryFn: async () => (await base44.functions.invoke('requestMessages', { submission_id: row.id })).data,
  });
  const messages = thread.data?.messages || [];

  const send = async () => {
    if (!/[\p{L}\p{N}]/u.test(body)) { setError('Write a message before sending.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await base44.functions.invoke('requestMessages', { action: 'post', submission_id: row.id, subject, body });
      if (response.data?.error) throw new Error(response.data.error);
      setBody('');
      setNotice(response.data?.notification?.ok
        ? (admin ? 'Sent. The client has been emailed this update.' : 'Reply sent. The team has been notified.')
        : 'Message posted to the thread.');
      queryClient.invalidateQueries({ queryKey: key });
    } catch (failure) {
      setError(failure.response?.data?.error || failure.message || 'The message could not be sent.');
    } finally { setBusy(false); }
  };

  return <div className="space-y-4 rounded-[7px] border border-border bg-muted/30 p-4">
    <div>
      <h3 className="font-heading text-xl">Conversation</h3>
      <p className="text-sm text-muted-foreground">{admin ? 'Updates and delay notes here reach the client and are kept on their request.' : 'Notes from the team, and your replies to them.'}</p>
    </div>

    {thread.isPending ? <p role="status" className="text-sm text-muted-foreground">Loading conversation…</p>
      : thread.error ? <p role="alert" className="text-sm text-destructive">The conversation could not be loaded.</p>
        : !messages.length ? <p className="text-sm text-muted-foreground">No messages yet.</p>
          : <ol className="space-y-3">
            {messages.map((message) => <li key={message.id} className="rounded-[7px] border border-border bg-card p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="text-sm font-semibold">{message.author_role === 'agency' ? 'Freedom Foundry team' : (admin ? (message.author_name || 'Client') : 'You')}</p>
                <p className="text-xs text-muted-foreground">{message.created_date ? new Date(message.created_date).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : ''}</p>
              </div>
              {message.subject && <p className="mt-1 break-words text-xs uppercase tracking-[0.12em] text-muted-foreground">{message.subject}</p>}
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed">{message.body}</p>
            </li>)}
          </ol>}

    <div className="space-y-2">
      <label className="block text-sm">Subject<input aria-label="Message subject" className="admin-input mt-1" value={subject} onChange={(event) => setSubject(event.target.value)} /></label>
      <label className="block text-sm">{admin ? 'Update for the client' : 'Your reply'}<textarea aria-label={admin ? 'Update for the client' : 'Your reply'} className="admin-input mt-1" rows={4} value={body} onChange={(event) => { setBody(event.target.value); setError(''); }} placeholder={admin ? 'Share where things stand, or let them know about a delay.' : 'Reply to the team.'} /></label>
      <button type="button" onClick={send} disabled={busy} className="request-primary px-4 py-2 text-sm">{busy ? 'Sending…' : admin ? 'Send update' : 'Send reply'}</button>
      <p className="text-xs text-muted-foreground">{admin ? 'Sending emails the client this update. Their replies come to latricia@thebrandrevivalist.com.' : 'The team is notified when you reply here.'}</p>
      {notice && <p role="status" className="text-sm">{notice}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  </div>;
}