(() => { const { str, int, list, obj } = App.s;
const ok = a => a.question && Array.isArray(a.options) && a.options.length >= 3 && App.distinct(a.options) && a.options[a.answer_index] != null;
App.formats.mcq = { section: 'literature', kind: 'choice', validate: ok,
  ask: 'one MCQ (inference, theme, character, or vocabulary in context), 4 options, one correct.',
  fn: { name: 'make_mcq', description: 'One MCQ.', parameters: obj({ question: str, options: list('string'), answer_index: int, explanation: str }) } };
App.formats.phrase = { section: 'grammar', kind: 'choice', validate: a => ok(a) && a.question.includes('___'),
  ask: 'one sentence with a blank written ___ and 3-4 phrase options (idiom, collocation, grammar form, linker); one fits.',
  fn: { name: 'make_choose_phrase', description: 'Fill the blank with a phrase.', parameters: obj({ question: str, options: list('string'), answer_index: int, explanation: str }) } };
})();
