window.App = window.App || {};
App.generate = async function (plan) {
  const F = App.formats[plan.format]; let err;
  for (let t = 0; t < 2; t++) {
    try { const a = await App.tool(F.fn, App.prompts.generate(plan, F)); if (F.validate(a)) return { f: plan.format, a, plan }; err = new Error('Question failed validation'); }
    catch (e) { err = e; }
  }
  throw err;
};
