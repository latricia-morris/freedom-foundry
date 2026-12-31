import React, { useEffect, useState } from 'react';
import { Loader2, MailCheck, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const BATCH = 'command-the-room-webinar';

/** The Command the Room gift list: who it is held for, and the one send. */
export default function GiftBatchPanel() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    const res = await base44.functions.invoke('ctrGift', { action: 'status', batch: BATCH });
    setData(res.data);
  };

  useEffect(() => { load().catch(() => setData({ gifts: [] })); }, []);

  const act = async (action) => {
    setBusy(action);
    setMessage('');
    try {
      const res = await base44.functions.invoke('ctrGift', { action, batch: BATCH });
      if (action === 'test') setMessage(`Test sent to ${res.data.to}.`);
      if (action === 'send') setMessage(`Sent ${res.data.sent}. ${res.data.remaining} left.`);
      await load();
    } catch (e) {
      setMessage(e.response?.data?.error || e.message || 'That did not work.');
    } finally {
      setBusy('');
    }
  };

  const gifts = data?.gifts || [];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'On the list', value: data?.total ?? '—' },
          { label: 'Access live', value: data?.claimed ?? '—' },
          { label: 'Email sent', value: data?.emailed ?? '—' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">{stat.label}</p>
            <p className="mt-1 font-heading text-2xl text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => act('test')}
          disabled={!!busy}
          className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          {busy === 'test' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MailCheck className="h-3.5 w-3.5" />} Send test to me
        </button>
        <button
          type="button"
          onClick={() => { if (window.confirm('Send the gift email to everyone on this list who has not received it?')) act('send'); }}
          disabled={!!busy || !gifts.some((g) => !g.email_sent_at)}
          className="btn-forge inline-flex items-center gap-2 px-4 py-2 text-[10px] font-semibold uppercase tracking-widest disabled:opacity-50"
        >
          {busy === 'send' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Send to everyone
        </button>
        {message && <span className="text-xs text-muted-foreground">{message}</span>}
      </div>

      {!data ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : !gifts.length ? (
        <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
          Nobody on the gift list yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border/50 text-[10px] uppercase tracking-widest text-muted-foreground/70">
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Access</th>
                <th className="px-4 py-3 font-medium">Email sent</th>
              </tr>
            </thead>
            <tbody>
              {gifts.map((g) => (
                <tr key={g.id} className="border-t border-border/30">
                  <td className="break-words px-4 py-3 text-sm text-foreground">{g.email}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{[g.first_name, g.last_name].filter(Boolean).join(' ') || '—'}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{g.status === 'claimed' ? 'Live' : 'Waiting on sign-in'}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{g.email_sent_at ? new Date(g.email_sent_at).toLocaleDateString() : 'Not yet'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}