import React from 'react';
import LongText from './LongText';

/** A single checkbox, with notes when the exercise asks for them. */
export default function CheckLine({ exercise, answers, onChange }) {
  const checked = answers[exercise.field] === 'yes';
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <label className="flex items-center gap-3 text-sm font-medium text-foreground">
        <input
          type="checkbox"
          className="h-4 w-4 flex-shrink-0 accent-primary"
          checked={checked}
          onChange={(e) => onChange(exercise.field, e.target.checked ? 'yes' : '')}
        />
        {exercise.title}
      </label>
      {exercise.note && (
        <div className="mt-4">
          <LongText
            id={`${exercise.field}.note`}
            label="Notes"
            rows={3}
            value={answers[`${exercise.field}.note`] || ''}
            onChange={(v) => onChange(`${exercise.field}.note`, v)}
          />
        </div>
      )}
    </section>
  );
}