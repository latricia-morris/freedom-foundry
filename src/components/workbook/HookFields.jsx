import React from 'react';
import Field from './fields/Field';
import CheckField from './fields/CheckField';

const ASK_TESTS = [
  'They can answer it silently with a yes.',
  "It's about their experience.",
  "It moves them toward what I'm about to say.",
];

const FIELDS = {
  Ask: [{ id: 'm9.ask.question', label: 'The question', type: 'short' }],
  Act: [
    { id: 'm9.act.instruction', label: 'One-sentence instruction', type: 'short' },
    { id: 'm9.act.tie', label: 'How it ties to my message', type: 'short' },
  ],
  Reveal: [
    { id: 'm9.reveal.line', label: 'The surprising line', type: 'short' },
    { id: 'm9.reveal.loop', label: 'The curiosity-loop question it opens', type: 'short' },
    { id: 'm9.reveal.close', label: "Where I'll close it", type: 'short' },
  ],
};

/** Fields that follow the door and hook chosen above. */
export default function HookFields({ exercise, answers, onChange }) {
  const hook = answers['m9.door'] === 'The hook' ? answers['m9.hook'] : '';
  if (!hook) return null;
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h3 className="font-heading text-xl text-foreground">{exercise.title}</h3>
      <div className="mt-4 space-y-4">
        {(FIELDS[hook] || []).map((field) => (
          <Field key={field.id} field={field} answers={answers} onChange={onChange} />
        ))}
        {hook === 'Ask' && ASK_TESTS.map((label, i) => (
          <CheckField
            key={label}
            id={`m9.ask.test${i + 1}`}
            label={label}
            value={answers[`m9.ask.test${i + 1}`] || ''}
            onChange={(v) => onChange(`m9.ask.test${i + 1}`, v)}
          />
        ))}
      </div>
    </section>
  );
}