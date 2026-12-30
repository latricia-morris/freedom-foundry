// Guarantee wording, built from one course's own settings so nothing is fixed
// to a particular window, exercise count or work-through length.

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

export const numberWord = (n) => WORDS[Number(n)] || String(n);

/** "the first exercise" / "the first three exercises" */
export const exercisePhrase = (count) =>
  Number(count) === 1 ? 'the first exercise' : `the first ${numberWord(count)} exercises`;

/** The guarantee as one sentence, in the course's own numbers. */
export function guaranteeSummary({ exercise_count = 0, days = 30, workthrough_days = 5 } = {}) {
  return `Complete ${exercisePhrase(exercise_count)} in the workbook, and if the course still isn't worth it to you, ask for a refund within ${days} days and you'll receive all of your money back. If you haven't finished the exercises when you ask, you'll get a single ${workthrough_days}-day window to work through them first.`;
}

/** The terms behind the sentence, for the "How the guarantee works" panel. */
export function guaranteeTerms(course = {}) {
  const days = course.days || 30;
  const wd = course.workthrough_days || 5;
  const count = course.exercise_count || 0;
  return [
    `The ${days} days are counted from the date you bought ${course.title || 'the course'}, not from when you start it.`,
    `The exercises that count are ${exercisePhrase(count)} in that course's workbook. Your progress is saved as you write.`,
    `Ask from My progress in the Academy. If the exercises are finished, your request goes straight through.`,
    `If they are not finished, you get one ${wd}-day window to complete them. It cannot be started a second time.`,
    course.refund_contact_email
      ? `Questions about a refund go to ${course.refund_contact_email}.`
      : 'Questions about a refund go to the address on your receipt.',
  ];
}