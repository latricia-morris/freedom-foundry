import { MODULE_WORKBOOKS_ADVANCED } from './moduleWorkbooksAdvanced';

// The Command the Room workbook, one set of exercises per module.
// Titles and instructions are the author's own words. Nothing here is generated.
export const MODULE_WORKBOOKS = {
  1: [
    {
      id: 'rockstar-dump',
      title: 'Rockstar List brain dump',
      instruction: "Pause the video and write down your wins, including hard things you came up stronger from. Write messy. Don't polish.",
      fields: [{ id: 'm1.dump', type: 'long' }],
    },
    {
      id: 'strongest-three',
      title: 'My strongest three',
      instruction: "Pick the three you can most readily connect to the transformation people get when they work with you. Don't pick the most impressive ones.",
      fields: [
        { id: 'm1.win1', label: 'Rockstar Win 1', type: 'short' },
        { id: 'm1.win2', label: 'Rockstar Win 2', type: 'short' },
        { id: 'm1.win3', label: 'Rockstar Win 3', type: 'short' },
      ],
    },
  ],
  2: [
    { id: 'fear-rater', kind: 'fears' },
    { id: 'fear-followup', kind: 'fear-followup' },
    {
      id: 'winning',
      title: 'What does winning look like for me?',
      fields: [{ id: 'm2.winning', type: 'short' }],
    },
    { id: 'fear-summary', kind: 'fear-summary' },
  ],
  3: [
    {
      id: 'freeze-replay',
      title: 'The freeze replay',
      instruction: 'Walk back through the last time you blanked or froze. What was the voice in your head saying right before your turn? Write it word for word.',
      fields: [{ id: 'm3.replay', type: 'long' }],
    },
    {
      id: 'false-belief',
      title: 'The false belief underneath',
      fields: [{ id: 'm3.belief', type: 'short' }],
    },
    {
      id: 'three-questions',
      title: 'Three questions',
      fields: [
        { id: 'm3.who', label: 'Who am I?', type: 'short' },
        { id: 'm3.serve', label: 'Who am I called to serve?', type: 'short' },
        { id: 'm3.connect', label: 'How do those two connect?', type: 'short' },
      ],
    },
    {
      id: 'belief-hold',
      title: 'Does this belief hold up?',
      fields: [{ id: 'm3.holds', type: 'short' }],
    },
  ],
  4: [
    { id: 'excited-rep', kind: 'practice', field: 'm4.rep.excited', title: '"I\'m excited" out loud' },
    { id: 'posture-rep', kind: 'practice', field: 'm4.rep.posture', title: 'Posture and breath', instruction: 'Breathe in for 4 seconds, out for 6.' },
    {
      id: 'worst-best',
      title: 'Worst case and best case',
      fields: [
        { id: 'm4.worst', label: 'Worst case', type: 'long' },
        { id: 'm4.best', label: 'Best case', type: 'long' },
      ],
    },
    {
      id: 'first-line',
      title: 'My first line, word for word',
      fields: [{ id: 'm4.first', type: 'short' }],
    },
    {
      id: 'central-idea',
      title: 'My central idea',
      fields: [
        { id: 'm4.bigidea', label: 'The big idea', type: 'short' },
        { id: 'm4.next', label: 'The next action I want them to take', type: 'short' },
        { id: 'm4.feel', label: 'How I want them to feel', type: 'short' },
      ],
    },
  ],
  5: [
    {
      id: 'manifesto',
      title: 'Movement manifesto brain dump',
      fields: [
        { id: 'm5.beliefs', label: 'Beliefs', type: 'long' },
        { id: 'm5.values', label: 'Values', type: 'long' },
        { id: 'm5.vision', label: 'Vision', type: 'long' },
        { id: 'm5.community', label: 'Community', type: 'long' },
        { id: 'm5.next', label: 'Next chapter', type: 'long' },
      ],
    },
    {
      id: 'core-reasons',
      title: 'My three core reasons',
      fields: [
        { id: 'm5.reason1', label: 'Core reason 1', type: 'short' },
        { id: 'm5.reason2', label: 'Core reason 2', type: 'short' },
        { id: 'm5.reason3', label: 'Core reason 3', type: 'short' },
      ],
    },
    { id: 'sounds-like-me', kind: 'check', field: 'm5.soundsLike', title: 'I read it back and it sounds like me.' },
  ],
  6: [
    { id: 'so-that', kind: 'repeat', field: 'm6.sothat', title: 'The "so that" exercise' },
    {
      id: 'one-liner',
      title: 'My one-liner',
      framework: 'I help [who] get [the change] without [the thing they dread].',
      fields: [{ id: 'm6.oneliner', type: 'long', rows: 3 }],
    },
    {
      id: 'commercial',
      title: 'My 30-second commercial',
      fields: [
        { id: 'm6.problem', label: "My people's problem in their own words", type: 'long' },
        { id: 'm6.belief', label: 'A belief I stand behind', type: 'long' },
        { id: 'm6.commercial', label: 'My 30-second commercial', type: 'long' },
      ],
    },
    {
      id: 'pitch',
      title: 'My elevator pitch',
      fields: [
        { id: 'm6.pitch.oneliner', label: 'My one-liner and belief', type: 'long' },
        { id: 'm6.pitch.moment', label: 'A moment from my story', type: 'long' },
        { id: 'm6.pitch.beforeafter', label: 'Before and after', type: 'long' },
        { id: 'm6.pitch.question', label: 'A closing question', type: 'long' },
      ],
    },
    { id: 'said-out-loud', kind: 'check', field: 'm6.saidOutLoud', title: 'I said it out loud.', note: true },
  ],
  ...MODULE_WORKBOOKS_ADVANCED,
};

/** The module number a title starts with, e.g. "Module 3: Finding Your Footing" is 3. */
export const moduleNumber = (title) => {
  const match = (title || '').match(/module\s+(\d+)/i);
  return match ? Number(match[1]) : null;
};