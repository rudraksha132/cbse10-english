window.App = window.App || {};
// AI marks every answer. Borderline writing (5-6) is marked twice and averaged.
App.grade = async function (q, answer) {
  let g = await App.tool(App.GRADE, App.prompts.grade(q, answer));
  g.score = Math.max(0, Math.min(10, +g.score || 0));
  if (App.formats[q.f].kind === 'write' && (g.score === 5 || g.score === 6)) {
    try { const g2 = await App.tool(App.GRADE, App.prompts.grade(q, answer)); g.score = Math.round((g.score + Math.max(0, Math.min(10, +g2.score || 0))) / 2); } catch {}
  }
  if (App.formats[q.f].kind === 'write') g.correct = g.score >= 6;
  g.upgrades = (Array.isArray(g.upgrades) ? g.upgrades : []).filter(u => u && u.original && u.better).slice(0, 3);
  return g;
};
