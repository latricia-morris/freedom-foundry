import React, { useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import ReportItemRow from '@/components/seo/ReportItemRow';
import ItemFields from '@/components/seo/ItemFields';
import { blankItem } from '@/lib/seo';

/** The report's keyword list, with manual add, edit and remove. */
export default function ReportItems({ reportId, items, onAdd, onSave, onDelete }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState(blankItem(reportId));
  const [busy, setBusy] = useState(false);

  const startAdd = () => {
    setDraft(blankItem(reportId));
    setAdding(true);
  };

  const submit = async () => {
    setBusy(true);
    try {
      await onAdd(draft);
      setAdding(false);
      setDraft(blankItem(reportId));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <h2 className="font-heading text-lg text-foreground">
          Keywords <span className="text-sm text-muted-foreground">({items.length})</span>
        </h2>
        <button
          type="button"
          onClick={startAdd}
          className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> Add item
        </button>
      </div>

      {adding && (
        <div className="border-t border-border/40 px-4 py-4">
          <ItemFields value={draft} onChange={setDraft} />
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={submit}
              disabled={busy || !String(draft.keyword || '').trim()}
              className="btn-forge inline-flex items-center gap-2 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add to report
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="rounded-md border border-border px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {!items.length ? (
        <p className="border-t border-border/40 px-4 py-6 text-sm text-muted-foreground">
          No keywords in this report yet. Run the report, or add one by hand.
        </p>
      ) : (
        <ul className="border-t border-border/40">
          {items.map((item) => (
            <ReportItemRow key={item.id} item={item} onSave={onSave} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}