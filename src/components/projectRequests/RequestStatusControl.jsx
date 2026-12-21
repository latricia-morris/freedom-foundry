import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { STATUS_OPTIONS } from '@/lib/requestStatus';

/** Agency-only status control. Declining emails the client one polite notice. */
export default function RequestStatusControl({ row }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState(row.status || 'submitted');
  const [reason, setReason] = useState(row.decline_reason || '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const save = async () => {
    setBusy(true); setMessage(''); setError('');
    try {
      const response = await base44.functions.invoke('updateRequestStatus', { id: row.id, status, decline_reason: reason });
      if (response.data?.error) throw new Error(response.data.error);
      if (status === 'declined') {
        setMessage(response.data?.decline?.ok
          ? 'Status saved. The client has been emailed the decline notice.'
          : 'Status saved. The decline email could not be sent.');
      } else {
        setMessage('Status saved. The client sees it on their request.');
      }
      queryClient.invalidateQueries({ queryKey: ['project-requests'] });
    } catch (failure) {
      setError(failure.response?.data?.error || failure.message || 'The status could not be saved.');
    } finally { setBusy(false); }
  };

  return <div className="space-y-3 rounded-[7px] border border-border bg-muted/30 p-4">
    <h3 className="font-heading text-xl">Request status</h3>
    <p className="text-sm text-muted-foreground">The client sees this status on their request and in their list.</p>
    <label className="block text-sm">Status<select aria-label="Request status" className="admin-input mt-1" value={status} onChange={(event) => { setStatus(event.target.value); setMessage(''); }}>
      {STATUS_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
    </select></label>
    {status === 'declined' && <label className="block text-sm">Brief reason to share (optional)<textarea aria-label="Decline reason" className="admin-input mt-1" rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="A sentence or two on why this is not a fit right now." /></label>}
    <button type="button" onClick={save} disabled={busy} className="request-primary px-4 py-2 text-sm">{busy ? 'Saving…' : 'Save status'}</button>
    {status === 'declined' && <p className="text-xs text-muted-foreground">Saving emails the client a polite decline notice with this reason.</p>}
    {message && <p role="status" className="text-sm">{message}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}