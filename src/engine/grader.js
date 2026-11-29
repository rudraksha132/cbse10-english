window.App = window.App || {};
// Non-writing formats are graded locally in 0ms from q.a; AI only marks typed writing answers.
App.gradeLocal = function (q, answer) {
  const F = App.formats[q.f], a = q.a || {}, skill = q.plan?.topic || q.f;
  const norm = s => String(s ?? '').trim();

  if (F.kind === 'choice') {
    const expected = a.options?.[a.answer_index];
    const correct = expected != null && norm(answer) === norm(expected);
    const feedback = correct
      ? (a.explanation || 'Well done!')
      : `The correct answer is "${expected}".${a.explanation ? ' ' + a.explanation : ''}`;
    return { correct, score: correct ? 10 : 0, feedback, improved: '', skill, upgrades: [] };
  }

  if (F.kind === 'match') {
    const pairs = Array.isArray(a.pairs) ? a.pairs : [];
    const map = new Map();
    for (const part of norm(answer).split('; ')) {
      const idx = part.indexOf(' = ');
      if (idx !== -1) map.set(part.slice(0, idx).trim(), part.slice(idx + 3).trim());
    }
    const correct = pairs.length > 0 && map.size === pairs.length && pairs.every(p => map.get(norm(p.a)) === norm(p.b));
    const feedback = correct
      ? 'All pairs matched correctly.'
      : 'Correct pairs: ' + pairs.map(p => `${p.a} = ${p.b}`).join('; ') + '.';
    return { correct, score: correct ? 10 : 0, feedback, improved: '', skill, upgrades: [] };
  }

  if (F.kind === 'seq') {
    const expected = q.f === 'timeline'
      ? (a.events || []).map((e, k) => `${k + 1}. ${e}`).join(' ').trim()
      : (a.words || []).join(' ').trim();
    const correct = expected.length > 0 && norm(answer) === expected;
    const feedback = correct
      ? (q.f === 'timeline' ? 'Events ordered correctly.' : 'Sentence built accurately.')
      : (q.f === 'timeline' ? `Correct order: ${expected}` : `Correct sentence: "${expected}".`);
    return { correct, score: correct ? 10 : 0, feedback, improved: '', skill, upgrades: [] };
  }

  return null;
};

// AI marks typed writing answers. Borderline writing (5-6) is marked twice and averaged.
App.grade = async function (q, answer) {
  if (App.formats[q.f].kind !== 'write') return App.gradeLocal(q, answer);
  let g = await App.tool(App.GRADE, App.prompts.grade(q, answer));
  g.score = Math.max(0, Math.min(10, +g.score || 0));
  if (g.score === 5 || g.score === 6) {
    try { const g2 = await App.tool(App.GRADE, App.prompts.grade(q, answer)); g.score = Math.round((g.score + Math.max(0, Math.min(10, +g2.score || 0))) / 2); } catch {}
  }
  g.correct = g.score >= 6;
  g.upgrades = (Array.isArray(g.upgrades) ? g.upgrades : []).filter(u => u && u.original && u.better).slice(0, 3);
  return g;
};
