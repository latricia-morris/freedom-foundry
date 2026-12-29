import React from 'react';
import LongText from './fields/LongText';
import ShortText from './fields/ShortText';
import PracticeRep from './fields/PracticeRep';
import CheckLine from './fields/CheckLine';
import SoThat from './fields/SoThat';
import FearRater from './fears/FearRater';
import FearFollowUps from './fears/FearFollowUps';
import FearSummary from './fears/FearSummary';

/** One workbook exercise, drawn by its kind. */
export default function Exercise({ exercise, answers, onChange }) {
  const kind = exercise.kind || 'fields';
  if (kind === 'fears') return <FearRater answers={answers} onChange={onChange} />;
  if (kind === 'fear-followup') return <FearFollowUps answers={answers} onChange={onChange} />;
  if (kind === 'fear-summary') return <FearSummary answers={answers} />;
  if (kind === 'practice') return <PracticeRep exercise={exercise} answers={answers} onChange={onChange} />;
  if (kind === 'check') return <CheckLine exercise={exercise} answers={answers} onChange={onChange} />;
  if (kind === 'repeat') return <SoThat exercise={exercise} answers={answers} onChange={onChange} />;

  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h3 className="font-heading text-xl text-foreground">{exercise.title}</h3>
      {exercise.instruction && <p className="mt-2 text-sm text-muted-foreground">{exercise.instruction}</p>}
      {exercise.framework && (
        <p className="mt-3 rounded-lg border border-dashed border-border bg-background/40 p-3 font-heading text-lg leading-snug text-foreground">
          {exercise.framework}
        </p>
      )}
      <div className="mt-4 space-y-4">
        {exercise.fields.map((field) => (field.type === 'long' ? (
          <LongText
            key={field.id}
            id={field.id}
            label={field.label}
            rows={field.rows}
            value={answers[field.id] || ''}
            onChange={(v) => onChange(field.id, v)}
          />
        ) : (
          <ShortText
            key={field.id}
            id={field.id}
            label={field.label}
            value={answers[field.id] || ''}
            onChange={(v) => onChange(field.id, v)}
          />
        )))}
      </div>
    </section>
  );
}