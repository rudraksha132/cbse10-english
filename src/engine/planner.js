window.App = window.App || {};
// AI plans; code only rejects invalid plans and falls back to picking a format (never content).
App.planner = {
  quota(section, counts) { const w = App.mastery.weights()[section]; return w != null && (counts[section] || 0) < Math.ceil(w * App.LIMITS.max) + 1; },
  reject(plan, log) {
    const F = App.formats[plan.format]; if (!F) return 'unknown format';
    if (log.slice(-3).some(r => r.fmt === plan.format && r.topic === plan.topic)) return 'repeats a recent format and topic';
    if (!this.quota(F.section, App.mastery.sectionCounts(log))) return 'section quota full';
    return '';
  },
  fallback(log, excl) {
    const tbl = App.mastery.table(App.store.hist), counts = App.mastery.sectionCounts(log);
    const ids = Object.keys(App.formats).filter(f => !excl.includes(f) && this.quota(App.formats[f].section, counts));
    const pool = ids.length ? ids : Object.keys(App.formats);
    pool.sort((a, b) => (tbl.format[a]?.m ?? -1) - (tbl.format[b]?.m ?? -1)); // weakest or unseen first
    const f = pool[0];
    return { done: false, format: f, topic: 'mixed revision', difficulty: App.mastery.level(tbl.format[f]?.m), reason: 'Picked to cover a weak or unseen format.' };
  },
  async next(idx, excl = []) {
    const log = App.session.log, force = idx >= App.LIMITS.max;
    const ctx = note => ({ table: App.mastery.table(App.store.hist), log, counts: App.mastery.sectionCounts(log), weights: App.mastery.weights(), idx,
      note: note + (force ? ' You must end now: done=true with a summary of strengths, weak spots and what to revise.' : idx < App.LIMITS.min ? ' Do not end yet.' : ` End with done=true and a short summary when you have enough evidence, at most ${App.LIMITS.max} questions.`) });
    let plan = await App.tool(App.PLAN, App.prompts.plan(ctx('')));
    if (force || (plan.done && idx >= App.LIMITS.min)) return { done: true, plan };
    let why = excl.includes(plan.format) ? 'format excluded' : this.reject(plan, log);
    if (why) { plan = await App.tool(App.PLAN, App.prompts.plan(ctx(`Your last plan was rejected: ${why}. Excluded formats: ${excl.join(', ') || 'none'}. Plan again and set done=false.`))); why = excl.includes(plan.format) ? 'format excluded' : this.reject(plan, log); }
    if (why || plan.done) plan = this.fallback(log, excl);
    return { done: false, plan };
  }
};
