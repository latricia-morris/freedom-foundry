export const FEARS = [
  { key: 'judgment', label: 'Judgment' },
  { key: 'rejection', label: 'Rejection' },
  { key: 'disagreement', label: 'Disagreement' },
  { key: 'comparison', label: 'Comparison' },
  { key: 'failure', label: 'Failure' },
  { key: 'not-enough', label: 'Not Being Enough' },
];

export const SCALE = ['Not a fear for me', 'Mild', 'Neutral', 'Strong', 'Overwhelming'];

export const keyFor = (fearKey) => `m2.fear.${fearKey}`;

/** A saved rating, or the neutral centre (3) before one is chosen. */
export const ratingOf = (answers, fearKey) => {
  const n = Number(answers[keyFor(fearKey)]);
  return Number.isFinite(n) && n >= 1 && n <= 5 ? Math.round(n) : 3;
};

export const rankedFears = (answers) =>
  FEARS.map((fear) => ({ ...fear, rating: ratingOf(answers, fear.key) }))
    .sort((a, b) => b.rating - a.rating);