window.App = window.App || {};
App.widgets = App.widgets || {};
App.widgets.seq = (q, ui) => {
  const a = q.a, E = App.esc, isT = q.f === 'timeline', ans = [];
  const bank = App.shuffle(isT ? a.events : [...a.words, ...(a.distractors || [])]).map((x, j) => ({ x, j }));
  const cls = isT ? 'seqlist' : 'tiles'; let locked = false;
  ui.shell(`<div class="q">${E(isT ? 'Put the events of \u201c' + (a.title || q.plan.topic) + '\u201d in order' : (a.instruction || 'Build the sentence'))}</div><div class="line ${cls}" id="ans"></div><div class="${cls}" id="bank"></div>`);
  const draw = () => {
    const mk = arr => arr.map(o => `<button class="btn" data-j="${o.j}">${E(o.x)}</button>`).join('');
    $('#ans').innerHTML = mk(ans); $('#bank').innerHTML = mk(bank.filter(o => !ans.includes(o)));
    $('#ans').querySelectorAll('button').forEach(b => b.onclick = () => { if (locked) return; ans.splice(ans.findIndex(o => o.j == b.dataset.j), 1); draw(); });
    $('#bank').querySelectorAll('button').forEach(b => b.onclick = () => { if (locked) return; ans.push(bank.find(o => o.j == b.dataset.j)); draw(); });
    const c = $('#chk'); c.disabled = !ans.length;
    if (ans.length) c.onclick = () => { locked = true; ui.submit(isT ? ans.map((o, k) => (k + 1) + '. ' + o.x).join(' ') : ans.map(o => o.x).join(' ')); };
  };
  draw();
};
