(() => { const { str, bool, obj } = App.s;
App.PLAN = { name: 'plan_next_question', description: 'Decide the next question, or end the session.',
  parameters: obj({ done: bool, format: { type: 'string', enum: Object.keys(App.formats) }, topic: str, difficulty: { type: 'string', enum: ['easy', 'board', 'hard'] }, reason: str, summary: str }, ['done']) };
})();
