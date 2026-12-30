import React from 'react';
import { Plus, X } from 'lucide-react';
import Field from './Field';

/**
 * Repeating entries: one row per story, answer or objection, added as needed.
 * When the exercise asks, the member's Module 1 wins are shown to add from.
 */
export default function Entries({ exercise, answers, onChange, wins = [] }) {
  const saved = Array.isArray(answers[exercise.id]) ? answers[exercise.id] : [];
  const rows = saved.length ? saved : [{}];
  const write = (next) => onChange(exercise.id, next);
  const setRow = (index, key, value) => write(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h3 className="font-heading text-xl text-foreground">{exercise.title}</h3>
      {exercise.instruction && <p className="mt-2 text-sm text-muted-foreground">{exercise.instruction}</p>}

      {exercise.showWins && (
        <div className="mt-4 rounded-lg border border-dashed border-border bg-background/30 p-4">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Your Rockstar Wins from Module 1</p>
          {wins.length ? (
            <ul className="mt-3 space-y-2">
              {wins.map((win, i) => (
                <li key={i} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 flex-1 text-sm text-foreground">{win}</span>
                  <button
                    type="button"
                    onClick={() => write([...rows, { heading: win }])}
                    className="rounded-md border border-border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Add as entry
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">Add your Rockstar Wins in Module 1 and they will show here.</p>
          )}
        </div>
      )}

      <div className="mt-4 space-y-5">
        {rows.map((row, i) => (
          <div key={i} className="rounded-lg border border-border/70 bg-background/20 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{i + 1}</p>
              <button
                type="button"
                onClick={() => write(rows.filter((_, idx) => idx !== i))}
                disabled={rows.length === 1}
                aria-label="Remove this entry"
                className="rounded-md border border-border p-1.5 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-4">
              {exercise.fields.map((field) => (
                <Field key={field.id} field={field} answers={row} onChange={(key, value) => setRow(i, key, value)} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => write([...rows, {}])}
        className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" /> {exercise.addLabel || 'Add an entry'}
      </button>

      {(exercise.extraFields || exercise.check) && (
        <div className="mt-6 space-y-4 border-t border-border pt-5">
          {(exercise.extraFields || []).map((field) => (
            <Field key={field.id} field={field} answers={answers} onChange={onChange} />
          ))}
          {exercise.check && <Field field={{ ...exercise.check, type: 'check' }} answers={answers} onChange={onChange} />}
        </div>
      )}
    </section>
  );
}