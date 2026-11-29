window.App = window.App || {};
// Plan then generate. If generation fails, replan with that format excluded.
App.pipeline = {
  async prepare(idx) {
    const excl = []; let err;
    for (let t = 0; t < 2; t++) {
      const r = await App.planner.next(idx, excl);
      if (r.done) return r;
      try { return await App.generate(r.plan); } catch (e) { err = e; excl.push(r.plan.format); }
    }
    throw err;
  }
};
