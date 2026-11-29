window.App = window.App || {};
App.generate = async function (plan, onPartial, signal) {
  const F = App.formats[plan.format]; let err;
  for (let t = 0; t < 2; t++) {
    try {
      const a = await App.streamTool(F.fn, App.prompts.generate(plan, F), onPartial, signal);
      if (F.validate(a)) return { done: false, f: plan.format, a, plan };
      err = new Error('Question failed validation');
    } catch (e) { err = e; if (e?.name === 'AbortError' || signal?.aborted) break; }
  }
  throw err;
};

App.batchSchema = function () {
  const { str, int, list, obj } = App.s;
  const itemProps = {
    question: str, options: list('string'), answer_index: int, explanation: str,
    instruction: str, pairs: { type: 'array', items: obj({ a: str, b: str }) },
    words: list('string'), distractors: list('string'), title: str, events: list('string'),
    task: str, word_limit: int, hints: list('string'), model_answer: str, checklist: list('string')
  };
  return obj({ items: { type: 'array', items: { type: 'object', properties: itemProps } } }, ['items']);
};

// Stream all planned questions in one Gemini call, emitting per-slot partials and resolving each slot as soon as the next begins.
App.generateBatch = async function (plans, onSlotPartial, onSlotDone, signal) {
  let doneCount = 0;
  const fn = { name: 'make_batch', parameters: App.batchSchema() };
  const res = await App.streamTool(fn, App.prompts.batch(plans), parsed => {
    const arr = Array.isArray(parsed?.items) ? parsed.items : [];
    while (doneCount < arr.length - 1 && doneCount < plans.length) {
      onSlotDone(doneCount, arr[doneCount]);
      doneCount++;
    }
    if (doneCount < arr.length && doneCount < plans.length) {
      onSlotPartial(doneCount, arr[doneCount]);
    }
  }, signal);
  const arr = Array.isArray(res?.items) ? res.items : [];
  while (doneCount < plans.length) {
    onSlotDone(doneCount, arr[doneCount]);
    doneCount++;
  }
};
