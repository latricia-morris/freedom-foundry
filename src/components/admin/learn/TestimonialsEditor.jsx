import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Field, GHOST } from '@/components/admin/learn/fields';
import { ImageField } from '@/components/admin/learn/MediaFields';

const EMPTY = { quote: '', name: '', photo_url: '', video_url: '', free_access: false };
const store = () => base44.entities.LearnTestimonial;

/** The quotes shown on the sales page. Nothing appears there until one is added. */
export default function TestimonialsEditor({ offeringId }) {
  const { toast } = useToast();
  const [items, setItems] = useState(null);
  const [draft, setDraft] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = () => store().filter({ offering_id: offeringId }, 'sort_order', 100).then(setItems).catch(() => setItems([]));

  useEffect(() => { load(); }, [offeringId]);

  const run = async (work, done) => {
    setBusy(true);
    try {
      await work();
      await load();
      if (done) toast({ title: done });
    } catch (e) {
      toast({ title: 'That did not save', description: e.response?.data?.error || e.message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const edit = (id, patch) => setItems((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const save = (t) => run(() => store().update(t.id, {
    quote: t.quote || '', name: t.name || '', photo_url: t.photo_url || '',
    video_url: t.video_url || '', free_access: !!t.free_access,
  }), 'Testimonial saved');

  const add = () => run(async () => {
    await store().create({ offering_id: offeringId, ...draft, sort_order: items?.length || 0 });
    setDraft(EMPTY);
  }, 'Testimonial added');

  const remove = (t) => {
    if (!window.confirm('Delete this testimonial?')) return;
    run(() => store().delete(t.id), 'Deleted');
  };

  if (!items) return <p className="text-sm text-muted-foreground">Loading testimonials…</p>;

  return (
    <div className="space-y-4 border-t border-border pt-5">
      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Testimonials</p>
        <p className="mt-1 text-xs text-muted-foreground">Shown on the sales page. The section stays hidden until the first quote is added.</p>
      </div>

      {items.map((t) => (
        <div key={t.id} className="space-y-3 rounded-lg border border-border p-4">
          <Field label="Quote">
            <textarea className="admin-input min-h-20" value={t.quote || ''} onChange={(e) => edit(t.id, { quote: e.target.value })} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name"><input className="admin-input" value={t.name || ''} onChange={(e) => edit(t.id, { name: e.target.value })} /></Field>
            <Field label="Video link" hint="Optional. Bunny, YouTube or Vimeo."><input className="admin-input" value={t.video_url || ''} onChange={(e) => edit(t.id, { video_url: e.target.value })} /></Field>
          </div>
          <ImageField label="Photo (optional)" value={t.photo_url} onChange={(photo_url) => edit(t.id, { photo_url })} />
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={!!t.free_access} onChange={(e) => edit(t.id, { free_access: e.target.checked })} />
            Received free access in exchange for feedback
          </label>
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={() => save(t)} disabled={busy} className={GHOST}>
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save
            </button>
            <button type="button" onClick={() => remove(t)} className={GHOST}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
          </div>
        </div>
      ))}

      <div className="space-y-3 rounded-lg border border-dashed border-border p-4">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Add a testimonial</p>
        <Field label="Quote">
          <textarea className="admin-input min-h-20" value={draft.quote} onChange={(e) => setDraft({ ...draft, quote: e.target.value })} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name"><input className="admin-input" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
          <Field label="Video link" hint="Optional. Bunny, YouTube or Vimeo."><input className="admin-input" value={draft.video_url} onChange={(e) => setDraft({ ...draft, video_url: e.target.value })} /></Field>
        </div>
        <ImageField label="Photo (optional)" value={draft.photo_url} onChange={(photo_url) => setDraft({ ...draft, photo_url })} />
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={draft.free_access} onChange={(e) => setDraft({ ...draft, free_access: e.target.checked })} />
          Received free access in exchange for feedback
        </label>
        <button type="button" onClick={add} disabled={busy || !draft.quote.trim()} className={GHOST}>
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add testimonial
        </button>
      </div>
    </div>
  );
}