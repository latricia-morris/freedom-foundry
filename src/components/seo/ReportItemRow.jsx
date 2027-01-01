import React, { useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import ItemFields from '@/components/seo/ItemFields';
import { difficultyTier, formatMoney, formatNumber } from '@/lib/seo';

/** One keyword row: readable at rest, editable in place. */
export default function ReportItemRow({ item, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item);
  const [busy, setBusy] = useState(false);

  const tier = difficultyTier(item.difficulty);

  const save = async () => {
    setBusy(true);
    try {
      await onSave(item.id, draft);
      setEditing(false);
    } finally {
      setBusy(false);
    }
  };

  if (editing) {
    return (
      <li className="border-t border-border/40 px-4 py-4">
        <ItemFields value={draft} onChange={setDraft} />
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={save}
            disabled={busy || !String(draft.keyword || '').trim()}
            className="btn-forge inline-flex items-center gap-2 px-3 py-2 text-[10px] font-semibold uppercase tracking-widest disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" /> Save
          </button>
          <button
            type="button"
            onClick={() => { setDraft(item); setEditing(false); }}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" /> Cancel
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="border-t border-border/40 px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-medium text-foreground">{item.keyword}</p>
          <p className="mt-0.5 break-words text-xs text-muted-foreground">
            {[item.topic, item.search_intent].filter(Boolean).join(' · ') || 'No seed recorded'}
          </p>
        </div>
        <div className="flex flex-shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => { setDraft(item); setEditing(true); }}
            aria-label={`Edit ${item.keyword}`}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <Pencil className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            aria-label={`Remove ${item.keyword}`}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
        <span>Volume <span className="text-foreground">{formatNumber(item.volume)}</span></span>
        <span>CPC <span className="text-foreground">{formatMoney(item.cpc)}</span></span>
        <span>Difficulty <span className={tier.className}>{tier.label}</span></span>
        <span>Rank <span className="text-foreground">{item.current_rank_position || '—'}</span></span>
      </div>

      {item.recommended_action && (
        <p className="mt-2 break-words text-xs text-primary">{item.recommended_action}</p>
      )}
    </li>
  );
}