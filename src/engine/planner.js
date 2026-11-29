window.App = window.App || {};
// Fast local adaptive planner for 0ms question start; AI only summarises at session end.
App.planner = {
  _planned: [],
  TOPICS: {
    literature: [
      'A Letter to God', 'Nelson Mandela: Long Walk to Freedom', 'Two Stories about Flying',
      'From the Diary of Anne Frank', 'Glimpses of India', 'Mijbil the Otter', 'Madam Rides the Bus',
      'The Sermon at Benares', 'The Proposal', 'Dust of Snow', 'Fire and Ice', 'A Tiger in the Zoo',
      'The Ball Poem', 'Amanda!', 'The Tale of Custard the Dragon', 'A Triumph of Surgery',
      'The Thief\'s Story', 'The Midnight Visitor', 'A Question of Trust', 'Footprints Without Feet',
      'The Making of a Scientist', 'The Necklace', 'Bholi', 'The Book That Saved the Earth'
    ],
    grammar: [
      'determiners', 'tenses', 'modals', 'subject-verb concord',
      'reported speech', 'gap filling', 'sentence transformation', 'vocabulary & collocations'
    ],
    writing: [
      'formal letter', 'analytical paragraph', 'descriptive paragraph', 'diary entry', 'short story'
    ]
  },
  quota(section, counts) { const w = App.mastery.weights()[section]; return w != null && (counts[section] || 0) < Math.ceil(w * App.LIMITS.max) + 1; },
  reject(plan, log) {
    const F = App.formats[plan.format]; if (!F) return 'unknown format';
    if (log.slice(-3).some(r => r.fmt === plan.format && r.topic === plan.topic)) return 'repeats a recent format and topic';
    if (!this.quota(F.section, App.mastery.sectionCounts(log))) return 'section quota full';
    return '';
  },
  prior(idx) {
    const log = App.session.log;
    if (idx === 0 && log.length === 0) this._planned = [];
    const out = [];
    for (let k = 0; k < idx; k++) {
      const r = log[k] || this._planned[k];
      if (r) out.push(r);
    }
    return out;
  },
  pick(idx, excl = []) {
    const log = this.prior(idx), tbl = App.mastery.table(App.store.hist);
    const counts = App.mastery.sectionCounts(log), weights = App.mastery.weights();
    const all = Object.keys(App.formats).filter(f => !excl.includes(f));
    const quotaPool = all.filter(f => this.quota(App.formats[f].section, counts));
    const pool = quotaPool.length ? quotaPool : (all.length ? all : Object.keys(App.formats));
    const total = Math.max(1, log.length), recentFmts = log.slice(-2).map(r => r.fmt);

    pool.sort((a, b) => {
      const sa = App.formats[a].section, sb = App.formats[b].section;
      const gapA = (weights[sa] || 0) - (counts[sa] || 0) / total;
      const gapB = (weights[sb] || 0) - (counts[sb] || 0) / total;
      const mA = tbl.format[a]?.m ?? -1, mB = tbl.format[b]?.m ?? -1;
      const repA = recentFmts.includes(a) ? 0.6 : 0, repB = recentFmts.includes(b) ? 0.6 : 0;
      const scoreA = mA + repA - gapA * 1.5;
      const scoreB = mB + repB - gapB * 1.5;
      return scoreA - scoreB;
    });

    const f = pool[0], sec = App.formats[f].section;
    const recentTopics = new Set(log.slice(-3).filter(r => r.fmt === f).map(r => r.topic));
    const tPool = (this.TOPICS[sec] || ['mixed revision']).filter(t => !recentTopics.has(t));
    const topics = tPool.length ? tPool : (this.TOPICS[sec] || ['mixed revision']);
    topics.sort((a, b) => (tbl.topic[a]?.m ?? -1) - (tbl.topic[b]?.m ?? -1) + (Math.random() - 0.5) * 0.15);
    const topic = topics[0];

    this._planned[idx] = { fmt: f, topic };
    const m = tbl.topic[topic]?.m ?? tbl.format[f]?.m;
    const difficulty = App.mastery.level(m);
    const reason = m == null
      ? (idx === 0 ? `Starting with ${sec}: ${topic}.` : `Exploring unseen ${f} (${topic}).`)
      : `Targeting ${topic} (${Math.round(m * 100)}% mastery).`;
    return { done: false, plan: { done: false, format: f, topic, difficulty, reason } };
  },
  fallback(log, excl) { return this.pick(log.length, excl).plan; },
  async next(idx, excl = []) {
    const log = App.session.log;
    if (idx < App.LIMITS.max) return this.pick(idx, excl);
    const ctx = { table: App.mastery.table(App.store.hist), log, counts: App.mastery.sectionCounts(log), weights: App.mastery.weights(), idx,
      note: 'You must end now: done=true with a summary of strengths, weak spots and what to revise.' };
    try {
      const plan = await App.tool(App.PLAN, App.prompts.plan(ctx));
      return { done: true, plan: { ...plan, done: true } };
    } catch {
      return { done: true, plan: { done: true, summary: 'Practice session complete.' } };
    }
  }
};
