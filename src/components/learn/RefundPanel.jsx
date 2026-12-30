import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { learnApi } from '@/lib/learn';
import { guaranteeSummary } from '@/lib/guarantee';
import HowGuaranteeWorks from '@/components/learn/HowGuaranteeWorks';

const shortDate = (iso) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '');

/** The guarantee on each purchased course, and the way to ask for a refund. */
export default function RefundPanel() {
  const { toast } = useToast();
  const [courses, setCourses] = useState(null);
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await learnApi('guarantee');
    setCourses(res.courses || []);
  }, []);

  useEffect(() => { load(); }, [load]);

  if (!courses) return null;
  const shown = courses.filter((c) => c.guarantee_enabled);
  if (!shown.length) return null;

  const openCourses = courses.filter((c) => c.refund_open);
  const selected = openCourses.find((c) => c.id === choice) || openCourses[0];

  const submit = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await learnApi('requestRefund', { offering_id: selected.id, reason });
      setOpen(false);
      setReason('');
      await load();
      toast({
        title: res.status === 'workthrough' ? 'Your window has started' : 'Your request is in',
        description: res.status === 'workthrough'
          ? `Finish the exercises within ${selected.workthrough_days} days, then ask again.`
          : 'Your refund request has been sent.',
      });
    } catch (e) {
      toast({ title: 'Could not send the request', description: e.response?.data?.error || e.message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="editorial-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.3em] text-primary">Guarantee</p>
          <h2 className="mt-2 font-heading text-2xl font-light text-foreground">Refunds</h2>
        </div>
        {openCourses.length > 0 && (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground">
            <RotateCcw className="h-3.5 w-3.5" /> Request a refund
          </button>
        )}
      </div>

      <div className="mt-6 space-y-5">
        {shown.map((c) => (
          <div key={c.id} className="border-t border-border pt-5 first:border-0 first:pt-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-heading text-lg text-foreground">{c.title}</h3>
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {c.within_window ? `${c.days} days from ${shortDate(c.purchased_at)}` : `Window closed ${shortDate(c.window_ends_at)}`}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {guaranteeSummary({ exercise_count: c.exercise_count, days: c.days, workthrough_days: c.workthrough_days })}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>
                {c.exercises_complete
                  ? `All ${c.exercise_count} exercises complete`
                  : `${Math.min(c.completed_count, c.required_count)} of ${c.required_count} exercises complete`}
              </span>
              {c.request?.status === 'requested' && <span className="text-primary">Refund requested {shortDate(c.request.requested_at)}</span>}
              {c.request?.status === 'approved' && <span className="text-primary">Refund approved</span>}
              {c.request?.status === 'refunded' && <span className="text-primary">Refunded</span>}
              {c.request?.status === 'declined' && <span>Request declined</span>}
              {c.workthrough_active && (
                <span className="text-primary">Work-through window ends {shortDate(c.request?.workthrough_ends_at)}</span>
              )}
              <HowGuaranteeWorks course={c} />
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl font-light">Request a refund</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {openCourses.length > 1 ? (
              <label className="block">
                <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Which course</span>
                <select className="admin-input mt-2" value={selected?.id || ''} onChange={(e) => setChoice(e.target.value)}>
                  {openCourses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </label>
            ) : (
              <p className="text-sm text-foreground">{selected?.title}</p>
            )}
            {selected && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {selected.exercises_complete
                  ? `All ${selected.exercise_count} exercises are complete, so your request goes straight through.`
                  : `If the exercises aren't finished, you'll get one ${selected.workthrough_days}-day window to complete them.`}
              </p>
            )}
            <label className="block">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Anything to add (optional)</span>
              <textarea className="admin-input mt-2 min-h-24" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <button type="button" onClick={submit} disabled={busy || !selected} className="btn-forge inline-flex w-full items-center justify-center gap-2 rounded-md px-5 py-3 text-xs font-semibold uppercase tracking-widest disabled:opacity-50">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Send refund request
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}