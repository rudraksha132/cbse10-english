(() => { const { str, int, list, obj } = App.s;
const P = obj({ task: str, word_limit: int, hints: list('string'), model_answer: str, checklist: list('string') });
const ok = a => a.task && a.model_answer && Array.isArray(a.checklist) && a.checklist.length;
const W = (section, name, description, ask) => ({ section, kind: 'write', validate: ok, ask, fn: { name, description, parameters: P } });
App.formats.letter = W('writing', 'make_letter', 'Formal letter task.', 'one formal letter task with a situation, word limit 100-120, 4-6 hints, a model answer in full format, and a 6-item checklist.');
App.formats.paragraph = W('writing', 'make_paragraph', 'Paragraph task.', 'one analytical paragraph task (include a small data set in the task) or a descriptive paragraph; word limit about 120, hints, model answer, 5-item checklist.');
App.formats.diary = W('writing', 'make_diary_or_story', 'Diary or story task.', 'one diary entry or short story task with word limit about 120, hints, model answer, checklist.');
App.formats.long = W('literature', 'make_long_answer', 'Literature long answer.', 'one literature long-answer question (100-120 words) with 4-6 key points, model answer, checklist.');
})();
