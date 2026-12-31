import React, { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, Pencil, Star, X } from 'lucide-react';
import StarRating from '@/components/testimonials/StarRating';
import { testimonialApi } from '@/lib/testimonials';

const STATUS_STYLE = {
  pending: 'border-amber-500/40 text-amber-400',
  approved: 'border-emerald-500/40 text-emerald-400',
  rejected: 'border-destructive/50 text-destructive',
};

const FIELD = 'w-full rounded-xl border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none';

/** Everything members have said, with approve, edit, reject and feature. */
export default function TestimonialQueue() {
  const [rows, setRows] = useState(null);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('pending');
  const [itemFilter, setItemFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    const data = await testimonialApi('adminList', { status });
    setRows(data.testimonials || []);
    setItems(data.items || []);
  }, [status]);

  useEffect(() => { load().catch(() => setRows([])); }, [load]);

  const moderate = async (id, change) => {
    setBusy(id);
    try {
      await testimonialApi('moderate', { id, ...change });
      await load();
    } finally {
      setBusy('');
    }
  };

  const visible = (rows || []).filter((t) => itemFilter === 'all' || t.item_id === itemFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${FIELD} max-w-[180px]`}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">Everything</option>
        </select>
        <select value={itemFilter} onChange={(e) => setItemFilter(e.target.value)} className={`${FIELD} max-w-[280px]`}>
          <option value="all">All courses &amp; services</option>
          {items.map((i) => (
            <option key={`${i.type}:${i.id}`} value={i.id}>
              {i.type === 'service' ? 'Service · ' : 'Course · '}{i.title}
            </option>
          ))}
        </select>
      </div>

      {!rows ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : !visible.length ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Nothing waiting here. When someone writes one, it lands in this queue.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((t) => (
            <article key={t.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{t.display_name || 'Unnamed'}</p>
                  <p className="text-xs text-muted-foreground">{t.user_email || ''}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-primary">
                    {t.item_type === 'service' ? 'Service' : 'Course'} · {t.item_title || t.item_id}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StarRating value={t.rating || 0} size="h-4 w-4" />
                  <span className={`rounded-sm border px-2 py-0.5 text-[10px] uppercase tracking-wider ${STATUS_STYLE[t.status] || ''}`}>
                    {t.status}
                  </span>
                  {t.featured && (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-primary/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-primary">
                      <Star className="h-3 w-3" /> Featured
                    </span>
                  )}
                </div>
              </div>

              {editing === t.id ? (
                <div className="mt-4 space-y-2">
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={5} className={FIELD} />
                  {t.original_text && t.original_text !== draft && (
                    <p className="text-xs text-muted-foreground">Their original wording is kept on the record.</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => { await moderate(t.id, { text: draft }); setEditing(null); }}
                      className="btn-forge px-4 py-2 text-[10px] font-semibold uppercase tracking-widest"
                    >
                      Save edit
                    </button>
                    <button type="button" onClick={() => setEditing(null)} className="rounded-md border border-border px-4 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground">{t.text}</p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <button
                  type="button"
                  disabled={busy === t.id}
                  onClick={() => moderate(t.id, { status: 'approved' })}
                  className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-400 hover:bg-emerald-500/10 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" /> Approve
                </button>
                <button
                  type="button"
                  disabled={busy === t.id}
                  onClick={() => moderate(t.id, { status: 'rejected' })}
                  className="inline-flex items-center gap-1.5 rounded-md border border-destructive/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-destructive hover:bg-destructive/10 disabled:opacity-50"
                >
                  <X className="h-3.5 w-3.5" /> Reject
                </button>
                <button
                  type="button"
                  disabled={busy === t.id}
                  onClick={() => { setEditing(t.id); setDraft(t.text || ''); }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground disabled:opacity-50"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  disabled={busy === t.id}
                  onClick={() => moderate(t.id, { featured: !t.featured })}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground disabled:opacity-50"
                >
                  <Star className="h-3.5 w-3.5" /> {t.featured ? 'Unfeature' : 'Feature'}
                </button>
                {!t.public_permission && (
                  <span className="text-[10px] uppercase tracking-widest text-amber-400">No public permission</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}