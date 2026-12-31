import React, { useEffect, useState } from 'react';
import { Loader2, Play } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { testimonialApi } from '@/lib/testimonials';
import { SERVICES } from '@/lib/services';

const FIELD = 'w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none';

const BLANK = {
  label: 'Course review ask',
  item_type: 'course',
  item_id: '',
  delay_days: 7,
  review_template_name: 'TestimonialReminder',
  nudge_template_name: 'TestimonialReminderNudge',
  subject: "Quick favor, if you've got a minute.",
  enabled: true,
};

/** The reminder that follows a course or service, editable and reusable. */
export default function ReminderSettings() {
  const [rows, setRows] = useState(null);
  const [courses, setCourses] = useState([]);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('');

  const load = async () => {
    const [settings, offerings] = await Promise.all([
      base44.entities.TestimonialReminder.filter({}, '-created_date', 20),
      base44.entities.LearnOffering.filter({ kind: 'course', status: 'published' }, 'sort_order', 100),
    ]);
    setRows(settings?.items || []);
    setCourses(offerings?.items || []);
  };

  useEffect(() => { load().catch(() => setRows([])); }, []);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const payload = { ...draft, delay_days: Number(draft.delay_days) || 7 };
      if (draft.id) await base44.entities.TestimonialReminder.update(draft.id, payload);
      else await base44.entities.TestimonialReminder.create(payload);
      setDraft(null);
      await load();
      setMessage('Saved.');
    } catch (e) {
      setMessage(e.message || 'That did not save.');
    } finally {
      setSaving(false);
    }
  };

  const runNow = async () => {
    setRunning(true);
    setMessage('');
    try {
      const res = await testimonialApi('runReminders');
      setMessage(`Sent ${res.sent}. Skipped ${res.skipped}.`);
      await load();
    } catch (e) {
      setMessage(e.response?.data?.error || e.message || 'That did not run.');
    } finally {
      setRunning(false);
    }
  };

  const options = draft?.item_type === 'service'
    ? SERVICES.map((s) => ({ id: s.id, title: s.title }))
    : courses.map((c) => ({ id: c.id, title: c.title }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setDraft({ ...BLANK })} className="btn-forge px-4 py-2 text-[10px] font-semibold uppercase tracking-widest">
          New reminder
        </button>
        <button
          type="button"
          onClick={runNow}
          disabled={running}
          className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} Run now
        </button>
        {message && <span className="text-xs text-muted-foreground">{message}</span>}
      </div>

      {!rows ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
              <div className="min-w-0">
                <p className="text-sm text-foreground">{r.label}</p>
                <p className="text-xs text-muted-foreground">
                  {r.enabled ? 'On' : 'Paused'} · {r.delay_days || 7} days after · {r.item_type === 'service' ? 'service' : 'course'}
                  {r.item_id ? ` · ${options.find((o) => o.id === r.item_id)?.title || r.item_id}` : ' · every one'}
                  {r.last_run_at ? ` · last ran ${new Date(r.last_run_at).toLocaleDateString()}` : ''}
                </p>
              </div>
              <button type="button" onClick={() => setDraft({ ...r })} className="rounded-md border border-border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground">
                Edit
              </button>
            </div>
          ))}
          {!rows.length && !draft && (
            <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              No reminder yet. Create one and it will follow every course you choose.
            </p>
          )}
        </div>
      )}

      {draft && (
        <form onSubmit={save} className="space-y-4 rounded-xl border border-border bg-card p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Name</label>
              <input value={draft.label || ''} onChange={(e) => setDraft({ ...draft, label: e.target.value })} className={FIELD} />
            </div>
            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Send after (days)</label>
              <input type="number" min="1" value={draft.delay_days || 7} onChange={(e) => setDraft({ ...draft, delay_days: e.target.value })} className={FIELD} />
            </div>
            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Applies to</label>
              <select
                value={draft.item_type}
                onChange={(e) => setDraft({ ...draft, item_type: e.target.value, item_id: '' })}
                className={FIELD}
              >
                <option value="course">Courses</option>
                <option value="service">Services</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Which one</label>
              <select value={draft.item_id || ''} onChange={(e) => setDraft({ ...draft, item_id: e.target.value })} className={FIELD}>
                <option value="">Every one</option>
                {options.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Subject</label>
              <input value={draft.subject || ''} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} className={FIELD} />
            </div>
            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Review template</label>
              <input value={draft.review_template_name || ''} onChange={(e) => setDraft({ ...draft, review_template_name: e.target.value })} className={FIELD} />
            </div>
            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Not-started template</label>
              <input value={draft.nudge_template_name || ''} onChange={(e) => setDraft({ ...draft, nudge_template_name: e.target.value })} className={FIELD} />
            </div>
            <label className="flex items-end gap-2 pb-2 text-sm text-muted-foreground">
              <input type="checkbox" checked={!!draft.enabled} onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })} className="h-4 w-4 accent-primary" />
              Running
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn-forge px-5 py-2 text-[10px] font-semibold uppercase tracking-widest disabled:opacity-50">
              {saving ? 'Saving…' : 'Save reminder'}
            </button>
            <button type="button" onClick={() => setDraft(null)} className="rounded-md border border-border px-5 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}