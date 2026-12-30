import React from 'react';
import Field from './fields/Field';
import CheckField from './fields/CheckField';

const FIELDS = [
  { id: 'headline', label: 'Headline', type: 'short' },
  { id: 'bridge', label: 'Bridge', type: 'short' },
  { id: 'story', label: 'Story', type: 'long', rows: 3 },
  { id: 'closer', label: 'Closer', type: 'short' },
  { id: 'soundbite', label: 'Sound bite', type: 'short' },
];

/** The five questions people ask most, each built on the four pillars. */
export default function AnswerBuilder({ exercise, answers, onChange }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h3 className="font-heading text-xl text-foreground">{exercise.title}</h3>
      {exercise.instruction && <p className="mt-2 text-sm text-muted-foreground">{exercise.instruction}</p>}
      <div className="mt-5 space-y-6">
        {exercise.questions.map((question, i) => {
          const prefix = `m8.q${i + 1}`;
          return (
            <div key={question} className="rounded-lg border border-border/70 bg-background/20 p-4">
              <h4 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">{question}</h4>
              <div className="mt-3 space-y-4">
                {FIELDS.map((field) => (
                  <Field key={field.id} field={{ ...field, id: `${prefix}.${field.id}` }} answers={answers} onChange={onChange} />
                ))}
                <CheckField
                  id={`${prefix}.test`}
                  label={exercise.testLabel}
                  value={answers[`${prefix}.test`] || ''}
                  onChange={(v) => onChange(`${prefix}.test`, v)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}