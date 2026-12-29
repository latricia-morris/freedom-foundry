import React from 'react';
import LongText from './LongText';

/** A rep to do out loud: mark it done, and keep a note if you want one. */
export default function PracticeRep({ exercise, answers, onChange }) {
  const done = answers[`${exercise.field}.done`] === 'yes';
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h3 className="font-heading text-xl text-foreground">{exercise.title}</h3>
      {exercise.instruction && <p className="mt-2 text-sm text-muted-foreground">{exercise.instruction}</p>}
      <label className="mt-4 flex items-center gap-3 text-sm text-foreground">
        <input
          type="checkbox"
          className="h-4 w-4 flex-shrink-0 accent-primary"
          checked={done}
          onChange={(e) => onChange(`${exercise.field}.done`, e.target.checked ? 'yes' : '')}
        />
        Mark done
      </label>
      <div className="mt-4">
        <LongText
          id={`${exercise.field}.note`}
          label="Optional note"
          rows={3}
          value={answers[`${exercise.field}.note`] || ''}
          onChange={(v) => onChange(`${exercise.field}.note`, v)}
        />
      </div>
    </section>
  );
}