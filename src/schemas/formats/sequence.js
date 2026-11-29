(() => { const { str, list, obj } = App.s;
App.formats.arrange = { section: 'grammar', kind: 'seq', validate: a => (a.words || []).length >= 4,
  ask: 'one useful sentence as 6-10 ordered tokens (words) plus 1-3 distractors.',
  fn: { name: 'make_arrange', description: 'Sentence building.', parameters: obj({ instruction: str, words: list('string'), distractors: list('string') }) } };
App.formats.timeline = { section: 'literature', kind: 'seq', validate: a => (a.events || []).length >= 4,
  ask: '4-6 chapter events in correct order (events), each under 14 words.',
  fn: { name: 'make_timeline', description: 'Chapter event ordering.', parameters: obj({ title: str, events: list('string') }) } };
})();
