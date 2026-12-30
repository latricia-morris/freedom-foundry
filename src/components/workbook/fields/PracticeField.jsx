import React from 'react';
import LongText from './LongText';

/** One rep to do out loud: mark it done, and keep a note if the exercise asks. */
export default function PracticeField({ field, answers, onChange }) {
  const done = answers[`${field.id}.done`] === 'yes';
  return (
    <div className="rounded-lg border border-border/70 bg-background/30 p-4">
      <label className="flex items-start gap-3 text-sm text-foreground">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 flex-shrink-0 accent-primary"
          checked={done}
          onChange={(e) => onChange(`${field.id}.done`, e.target.checked ? 'yes' : '')}
        />
        <span>{field.label}</span>
      </label>
      <div className="mt-3">
        <LongText
          id={`${field.id}.note`}
          label={field.noteLabel || 'Optional note'}
          rows={3}
          value={answers[`${field.id}.note`] || ''}
          onChange={(v) => onChange(`${field.id}.note`, v)}
        />
      </div>
    </div>
  );
}