import React from 'react';
import { Plus, X } from 'lucide-react';

const BLANK = { want: '', so: '' };

/** Repeating "I want to … so that …" lines. */
export default function SoThat({ exercise, answers, onChange }) {
  const saved = Array.isArray(answers[exercise.field]) ? answers[exercise.field] : [];
  const rows = saved.length ? saved : [BLANK];
  const write = (next) => onChange(exercise.field, next);
  const setRow = (index, key, value) =>
    write(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h3 className="font-heading text-xl text-foreground">{exercise.title}</h3>
      <div className="mt-4 space-y-4">
        {rows.map((row, i) => (
          <div key={i} className="flex flex-wrap items-end gap-2">
            <div className="min-w-[9rem] flex-1">
              <label htmlFor={`${exercise.field}-${i}-want`} className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">I want to</label>
              <input
                id={`${exercise.field}-${i}-want`}
                className="admin-input"
                value={row.want || ''}
                onChange={(e) => setRow(i, 'want', e.target.value)}
              />
            </div>
            <div className="min-w-[9rem] flex-1">
              <label htmlFor={`${exercise.field}-${i}-so`} className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">so that</label>
              <input
                id={`${exercise.field}-${i}-so`}
                className="admin-input"
                value={row.so || ''}
                onChange={(e) => setRow(i, 'so', e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={() => write(rows.filter((_, idx) => idx !== i))}
              disabled={rows.length === 1}
              aria-label="Remove this line"
              className="mb-0.5 rounded-md border border-border p-2 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => write([...rows, BLANK])}
        className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" /> Add another
      </button>
    </section>
  );
}