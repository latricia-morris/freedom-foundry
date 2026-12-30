import React from 'react';
import Field from './fields/Field';
import PracticeRep from './fields/PracticeRep';
import CheckLine from './fields/CheckLine';
import SoThat from './fields/SoThat';
import Entries from './fields/Entries';
import AnswerBuilder from './AnswerBuilder';
import HookFields from './HookFields';
import FearRater from './fears/FearRater';
import FearFollowUps from './fears/FearFollowUps';
import FearSummary from './fears/FearSummary';

/** One workbook exercise, drawn by its kind. */
export default function Exercise({ exercise, answers, onChange, wins }) {
  const kind = exercise.kind || 'fields';
  if (kind === 'fears') return <FearRater answers={answers} onChange={onChange} />;
  if (kind === 'fear-followup') return <FearFollowUps answers={answers} onChange={onChange} />;
  if (kind === 'fear-summary') return <FearSummary answers={answers} />;
  if (kind === 'practice') return <PracticeRep exercise={exercise} answers={answers} onChange={onChange} />;
  if (kind === 'check') return <CheckLine exercise={exercise} answers={answers} onChange={onChange} />;
  if (kind === 'repeat') return <SoThat exercise={exercise} answers={answers} onChange={onChange} />;
  if (kind === 'entries') return <Entries exercise={exercise} answers={answers} onChange={onChange} wins={wins} />;
  if (kind === 'answer-builder') return <AnswerBuilder exercise={exercise} answers={answers} onChange={onChange} />;
  if (kind === 'hook') return <HookFields exercise={exercise} answers={answers} onChange={onChange} />;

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
        {exercise.fields.map((field) => {
          const shows = !field.showIf || answers[field.showIf.key] === field.showIf.value;
          return shows ? <Field key={field.id} field={field} answers={answers} onChange={onChange} /> : null;
        })}
      </div>
    </section>
  );
}