import React from 'react';
import LongText from '../fields/LongText';
import { FEARS, ratingOf } from './scale';

/** Only the fears rated 4 or 5 get the story and the new truth. */
export default function FearFollowUps({ answers, onChange }) {
  const focus = FEARS.filter((fear) => ratingOf(answers, fear.key) >= 4);
  if (!focus.length) return null;
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="space-y-6">
        {focus.map((fear) => (
          <div key={fear.key}>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-primary">{fear.label}</h4>
            <div className="mt-3 space-y-4">
              <LongText
                id={`m2.story.${fear.key}`}
                label="The story I tell myself"
                value={answers[`m2.story.${fear.key}`] || ''}
                onChange={(v) => onChange(`m2.story.${fear.key}`, v)}
              />
              <LongText
                id={`m2.truth.${fear.key}`}
                label="My new truth"
                value={answers[`m2.truth.${fear.key}`] || ''}
                onChange={(v) => onChange(`m2.truth.${fear.key}`, v)}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}