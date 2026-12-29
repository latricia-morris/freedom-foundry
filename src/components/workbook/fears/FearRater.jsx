import React from 'react';
import { FEARS, SCALE, keyFor, ratingOf } from './scale';

/** Six fears on a five-stop snap scale, each with a note on where it lands. */
export default function FearRater({ answers, onChange }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h3 className="font-heading text-xl text-foreground">Fear rater</h3>
      <div className="mt-4 space-y-6">
        {FEARS.map((fear) => {
          const rating = ratingOf(answers, fear.key);
          return (
            <div key={fear.key}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p className="text-sm font-medium text-foreground">{fear.label}</p>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary" aria-live="polite">
                  {rating} · {SCALE[rating - 1]}
                </p>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={rating}
                aria-label={`${fear.label}: ${SCALE[rating - 1]}`}
                onChange={(e) => onChange(keyFor(fear.key), e.target.value)}
                className="mt-2 h-9 w-full cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
              </div>
              <input
                type="text"
                className="admin-input mt-2"
                placeholder="Where do you feel this one most?"
                aria-label={`Where do you feel ${fear.label} most?`}
                value={answers[`m2.note.${fear.key}`] || ''}
                onChange={(e) => onChange(`m2.note.${fear.key}`, e.target.value)}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}