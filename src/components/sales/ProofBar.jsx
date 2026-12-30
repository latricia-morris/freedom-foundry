import React from 'react';

const ITEMS = [
  ['Selected from over 7,000 applications. Top 50 twice.', 'Next Top Speaker tournament, Speaker\u2019s Choice Award winner.'],
  ['Evening finalist twice.', 'Season 24 of The Blox, top six overall.'],
  ['12+ years leading workshops and presentations.', 'Small groups to large rooms.'],
];

/** Three proof points, in a row on wide screens and stacked on phones. */
export default function ProofBar() {
  return (
    <section className="border-y border-border">
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:grid-cols-3 sm:gap-8 sm:px-8 sm:py-10">
        {ITEMS.map(([bold, support]) => (
          <div key={bold} className="min-w-0">
            <p className="text-base font-semibold leading-snug text-foreground">{bold}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground/70">{support}</p>
          </div>
        ))}
      </div>
    </section>
  );
}