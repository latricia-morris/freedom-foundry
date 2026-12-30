// Modules 7 to 10 of the Command the Room workbook.
// Titles, instructions and prompts are the author's own words.
const M8_QUESTIONS = [
  'Tell me about yourself',
  'How did you get started?',
  'Who do you work with?',
  'What would you tell someone just starting out?',
  'How can I help you?',
];

const STORY_TYPES = ['Rock star', 'Lean in', 'Party', 'Tough', 'Turning point'];

export const MODULE_WORKBOOKS_ADVANCED = {
  7: [
    {
      id: 'story-finder',
      kind: 'entries',
      title: 'Story finder',
      instruction: "Look through your rock star list, your backstory from your manifesto, and your fear pages. Write a one-line heading for each story you find and pick its type. Don't polish.",
      showWins: true,
      addLabel: 'Add a story',
      fields: [
        { id: 'heading', label: 'One-line heading', type: 'short' },
        { id: 'type', label: 'Story type', type: 'dropdown', options: STORY_TYPES },
      ],
    },
    {
      id: 'is-it-a-story',
      title: 'Is it a story?',
      fields: [
        { id: 'm7.startFeeling', label: 'What was I feeling at the start?', type: 'short' },
        { id: 'm7.startBelief', label: 'What did I believe at the start?', type: 'short' },
        { id: 'm7.shifted', label: 'What shifted?', type: 'short' },
        { id: 'm7.nowFeeling', label: 'What do I feel and believe now?', type: 'short' },
        { id: 'm7.usedToThink', label: 'I used to think', type: 'short' },
        { id: 'm7.nowThink', label: 'now I think', type: 'short' },
      ],
    },
    {
      id: 'name-the-emotion',
      title: 'Name the emotion',
      fields: [
        { id: 'm7.startWord', label: 'Start of the story: one word, and what is underneath it', type: 'short' },
        { id: 'm7.endWord', label: 'End of the story: one word, and what is underneath it', type: 'short' },
      ],
    },
    {
      id: 'test-run',
      title: 'Test run',
      fields: [
        { id: 'm7.outLoud', label: 'The story, out loud', type: 'long' },
        { id: 'm7.connectors', label: "I replaced my 'and thens' with but, therefore, or because", type: 'check' },
        { id: 'm7.biggestBut', label: "My biggest 'but' is...", type: 'short' },
      ],
    },
    {
      id: 'stack-the-bank',
      kind: 'entries',
      title: 'Stack the story bank',
      instruction: "Write messy. Don't edit as you go.",
      addLabel: 'Add a story',
      fields: [
        { id: 'question', label: 'The question this answers', type: 'short' },
        { id: 'name', label: 'Story name', type: 'short' },
        { id: 'type', label: 'Story type', type: 'dropdown', options: STORY_TYPES },
        { id: 'conflict', label: 'Conflict', type: 'long', rows: 3 },
        { id: 'resolution', label: 'Resolution', type: 'long', rows: 3 },
        { id: 'takeaway', label: 'Takeaway', type: 'long', rows: 3, placeholder: "I'm telling you this because..." },
      ],
    },
    {
      id: 'go-to-stories',
      title: 'My three go-to stories',
      fields: [
        { id: 'm7.go1name', label: 'Story 1 name', type: 'short' },
        { id: 'm7.go1questions', label: 'Story 1 questions it answers', type: 'short' },
        { id: 'm7.go2name', label: 'Story 2 name', type: 'short' },
        { id: 'm7.go2questions', label: 'Story 2 questions it answers', type: 'short' },
        { id: 'm7.go3name', label: 'Story 3 name', type: 'short' },
        { id: 'm7.go3questions', label: 'Story 3 questions it answers', type: 'short' },
      ],
    },
    { id: 'real-person', kind: 'practice', field: 'm7.realPerson', title: 'Test it on a real person', noteLabel: 'How did they respond?' },
  ],
  8: [
    {
      id: 'answer-builder',
      kind: 'answer-builder',
      title: 'Answer builder',
      instruction: 'Write each word for word.',
      questions: M8_QUESTIONS,
      testLabel: "I could say this in one breath, it's a statement, and someone could repeat it tomorrow.",
    },
    {
      id: 'sound-bite',
      title: 'Find your sound bite',
      fields: [
        { id: 'm8.soundBecause', label: "I'm telling you this because...", type: 'short' },
        { id: 'm8.soundFlip', label: 'I used to think this, now I think this, flipped into advice', type: 'short' },
        { id: 'm8.soundEcho', label: 'My headline, echoed in new words', type: 'short' },
      ],
    },
    {
      id: 'shrink-drill',
      kind: 'entries',
      title: 'Shrink drill',
      addLabel: 'Add an answer',
      fields: [
        { id: 'answer', label: 'Which answer', type: 'dropdown', options: M8_QUESTIONS },
        { id: 'twoMinute', label: '2-minute version', type: 'long', rows: 4 },
        { id: 'sixty', label: '60-second version', type: 'long', rows: 3 },
        { id: 'thirty', label: '30-second version', type: 'long', rows: 2 },
        { id: 'oneSentence', label: 'One-sentence version', type: 'short' },
      ],
    },
    { id: 'partner', kind: 'practice', field: 'm8.partner', title: 'Practice with a partner', noteLabel: 'What did they remember?' },
  ],
  9: [
    {
      id: 'pick-your-door',
      title: 'Pick your door',
      fields: [
        { id: 'm9.door', label: 'My door', type: 'dropdown', options: ['The answer', 'The story', 'The hook'] },
        { id: 'm9.hook', label: 'My hook', type: 'dropdown', options: ['Ask', 'Act', 'Reveal'], showIf: { key: 'm9.door', value: 'The hook' } },
      ],
    },
    {
      id: 'know-the-room',
      title: 'Know the room',
      fields: [
        { id: 'm9.who', label: 'Who is in the room?', type: 'short' },
        { id: 'm9.first30', label: 'What do I want them to do in the first 30 seconds?', type: 'short' },
      ],
    },
    { id: 'build-your-hook', kind: 'hook', title: 'Build your hook' },
    {
      id: 'story-door',
      title: 'Story door',
      fields: [
        { id: 'm9.moment', label: 'The first moment something actually happens', type: 'long' },
        { id: 'm9.storyStart', label: 'The story starting there', type: 'long' },
      ],
    },
    {
      id: 'opening',
      title: 'My opening, word for word',
      instruction: "Mark it up: underline keywords, add a slash where you'll pause, and note where to slow down or speed up.",
      fields: [{ id: 'm9.opening', type: 'long', rows: 8 }],
    },
    {
      id: 'delivery',
      title: 'See it, do it, hear it',
      fields: [
        { id: 'm9.visual', label: 'One visual', type: 'short' },
        { id: 'm9.doIt', label: 'One small thing they can do', type: 'short' },
        { id: 'm9.voice', label: 'How my voice will carry the emotion', type: 'short' },
      ],
    },
    {
      id: 'pauses',
      title: 'Plan my pauses',
      fields: [
        { id: 'm9.pauseQuestion', label: 'After my question', type: 'short' },
        { id: 'm9.pauseCloser', label: 'Before my closer', type: 'short' },
        { id: 'm9.pauseEmotion', label: 'After something emotional', type: 'short' },
      ],
    },
    {
      id: 'self-check',
      title: 'Record and self-check',
      fields: [
        { id: 'm9.recorded', label: 'Record myself and listen back', type: 'practice' },
        { id: 'm9.check1', label: 'Does my first line sound like I believe it?', type: 'short' },
        { id: 'm9.check2', label: 'Where did I rush?', type: 'short' },
        { id: 'm9.check3', label: 'Where could I have paused?', type: 'short' },
        { id: 'm9.check4', label: 'How many fillers did I use?', type: 'short' },
        { id: 'm9.check5', label: 'Where was I flat?', type: 'short' },
      ],
    },
    { id: 'partner', kind: 'practice', field: 'm9.partner', title: 'Practice with a partner', noteLabel: 'What did they feel and remember?' },
  ],
  10: [
    {
      id: 'name-the-belief',
      kind: 'entries',
      title: 'Name the belief',
      addLabel: 'Add an objection',
      fields: [
        { id: 'objection', label: 'An objection or hesitation my people give', type: 'short' },
        { id: 'underneath', label: "What's underneath it", type: 'short' },
      ],
      extraFields: [
        { id: 'm10.belief', label: 'The belief in their words', type: 'long' },
        { id: 'm10.mirror', label: 'My mirror line', type: 'short', placeholder: 'Can I tell you what I hear a lot from people in rooms like this?' },
      ],
      check: { id: 'm10.nod', label: 'Someone in that room would nod yes to this.' },
    },
    {
      id: 'anchor',
      title: 'Anchor who they already are',
      fields: [
        { id: 'm10.done', label: 'What have they already done to get here?', type: 'short' },
        { id: 'm10.cost', label: 'What did it cost them to show up?', type: 'short' },
        { id: 'm10.dare', label: "What are they doing that most people wouldn't dare?", type: 'short' },
        { id: 'm10.observation', label: 'My one-sentence observation', type: 'short' },
        { id: 'm10.specific', label: "It's specific, true, and they could verify it in their own life.", type: 'check' },
      ],
    },
    {
      id: 'invite',
      title: 'Invite them to say it out loud',
      fields: [
        { id: 'm10.question', label: 'My one question', type: 'short' },
        { id: 'm10.line', label: 'The line I want them to say before they leave', type: 'short' },
        { id: 'm10.response', label: "How they'll respond", type: 'dropdown', options: ['Say it out loud', 'Say it to a neighbor', 'Type it in the chat', 'Write it down'] },
      ],
    },
    {
      id: 'three-questions',
      title: 'My three questions',
      fields: [
        { id: 'm10.believe', label: 'What do I want them to believe when they leave?', type: 'short' },
        { id: 'm10.feel', label: 'How do I want them to feel?', type: 'short' },
        { id: 'm10.next', label: 'What do I want them to do next?', type: 'short' },
      ],
    },
    {
      id: 'final-exercise',
      title: 'Final exercise',
      fields: [
        { id: 'm10.rep1', label: 'Say my three reasons out loud', type: 'practice' },
        { id: 'm10.rep2', label: 'Tell my three stories', type: 'practice' },
        { id: 'm10.rep3', label: 'Answer the five questions out loud (headline, bridge, story, closer, sound bite)', type: 'practice' },
        { id: 'm10.rep4', label: 'Record myself and listen back', type: 'practice' },
        { id: 'm10.flat', label: 'Where did I sound flat?', type: 'short' },
        { id: 'm10.keep', label: 'What do I want to keep?', type: 'short' },
      ],
    },
    {
      id: 'practice-plan',
      title: 'My practice plan',
      fields: [
        { id: 'm10.who', label: "Who I'll practice with", type: 'short' },
        { id: 'm10.when', label: 'When', type: 'short' },
        { id: 'm10.first', label: "What I'll work on first", type: 'short' },
      ],
    },
  ],
};