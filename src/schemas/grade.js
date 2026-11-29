(() => { const { str, int, bool, obj } = App.s;
App.GRADE = { name: 'grade_answer', description: 'Mark the answer like a CBSE examiner and suggest sharper wording.',
  parameters: obj({
    correct: bool, score: int, feedback: str, improved: str, skill: str,
    upgrades: { type: 'array', description: 'Optional. Plain words or phrases with advanced replacements. May be empty.', items: obj({ original: str, better: str, why: str }) }
  }, ['correct', 'score', 'feedback', 'skill']) };
})();
