import React from 'react';
import { SCALE, rankedFears } from './scale';

/** The six ratings, high to low, with the top one named. */
export default function FearSummary({ answers }) {
  const ranked = rankedFears(answers);
  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <h3 className="font-heading text-xl text-foreground">Your six ratings</h3>
      <ul className="mt-4 divide-y divide-border">
        {ranked.map((fear, i) => (
          <li key={fear.key} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <span className="flex min-w-0 items-center gap-2 text-sm text-foreground">
              <span className="text-muted-foreground">{i + 1}.</span>
              <span className="truncate">{fear.label}</span>
              {i === 0 && (
                <span className="rounded-md bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
                  Your focus fear
                </span>
              )}
            </span>
            <span className="text-xs text-muted-foreground">{fear.rating} · {SCALE[fear.rating - 1]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}