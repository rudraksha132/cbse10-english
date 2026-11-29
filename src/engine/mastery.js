window.App = window.App || {};
App.mastery = {
  // m = m + 0.4 * (score/10 - m)
  update(m, score) { return m == null ? score / 10 : m + 0.4 * (score / 10 - m); },
  level(m) { return m == null ? 'board' : m < 0.4 ? 'easy' : m < 0.75 ? 'board' : 'hard'; },
  table(hist) {
    const t = { format: {}, topic: {}, skill: {} };
    for (const r of hist) for (const [k, key] of [['format', r.fmt], ['topic', r.topic], ['skill', r.skill]]) {
      if (!key) continue;
      const e = t[k][key] || (t[k][key] = { n: 0, m: null });
      e.m = this.update(e.m, r.score); e.n++;
    }
    for (const k in t) for (const key in t[k]) t[k][key].m = Math.round(t[k][key].m * 100) / 100;
    return t;
  },
  sectionCounts(log) { const c = {}; for (const r of log) { const s = App.formats[r.fmt]?.section; if (s) c[s] = (c[s] || 0) + 1; } return c; },
  // Weights for sections that have at least one format, renormalised to sum 1.
  weights() {
    const have = new Set(Object.values(App.formats).map(f => f.section)), w = {}; let sum = 0;
    for (const s in App.BLUEPRINT) if (have.has(s)) { w[s] = App.BLUEPRINT[s]; sum += w[s]; }
    for (const s in w) w[s] = Math.round(w[s] / sum * 100) / 100;
    return w;
  }
};
