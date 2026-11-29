window.App = window.App || {};
App.generate = async function (plan, onPartial) {
  const F = App.formats[plan.format]; let err;
  for (let t = 0; t < 2; t++) {
    try {
      const a = await App.streamTool(F.fn, App.prompts.generate(plan, F), onPartial);
      if (F.validate(a)) return { done: false, f: plan.format, a, plan };
      err = new Error('Question failed validation');
    } catch (e) { err = e; }
  }
  throw err;
};
