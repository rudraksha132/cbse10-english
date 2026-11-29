window.App = window.App || {};
App.widgets = App.widgets || {};
App.widgets.match = (q, ui) => {
  const a = q.a, E = App.esc, L = App.shuffle(a.pairs.map(p => p.a)), R = App.shuffle(a.pairs.map(p => p.b)), link = {}; let selL = null;
  ui.shell(`<div class="q">${E(a.instruction || 'Match each word with its meaning')}</div><div class="cols"><div id="L"></div><div id="R"></div></div>`);
  const tag = n => String.fromCharCode(65 + n);
  const draw = () => {
    $('#L').innerHTML = L.map((x, k) => `<button class="btn ${selL === k ? 'sel' : ''}" data-k="${k}">${link[k] != null ? tag(k) + '. ' : ''}${E(x)}</button>`).join('');
    $('#R').innerHTML = R.map((x, k) => { const from = Object.keys(link).find(l => link[l] === k); return `<button class="btn" data-k="${k}">${from != null ? tag(+from) + '. ' : ''}${E(x)}</button>`; }).join('');
    $('#L').querySelectorAll('button').forEach(b => b.onclick = () => { selL = +b.dataset.k; draw(); });
    $('#R').querySelectorAll('button').forEach(b => b.onclick = () => { if (selL == null) return; for (const l in link) if (link[l] === +b.dataset.k) delete link[l]; link[selL] = +b.dataset.k; selL = null; draw(); });
    const c = $('#chk'); c.disabled = Object.keys(link).length < L.length;
    if (!c.disabled) c.onclick = () => ui.submit(L.map((x, k) => x + ' = ' + R[link[k]]).join('; '));
  };
  draw();
};
