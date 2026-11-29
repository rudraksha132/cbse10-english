window.App = window.App || {};
App.widgets = App.widgets || {};
App.widgets.match = (q, ui) => {
  let cur = q, built = false, L = [], R = [], link = {}, selL = null, locked = false;
  ui.shell(`<div class="q" id="q"></div><div class="cols" id="cols"><div id="L"></div><div id="R"></div></div><p class="mute" id="mstat"></p>`);
  const tag = n => String.fromCharCode(65 + n);
  const draw = () => {
    const E = App.esc;
    $('#L').innerHTML = L.map((x, k) => `<button class="btn ${selL === k ? 'sel' : ''}" data-k="${k}">${link[k] != null ? tag(k) + '. ' : ''}${E(x)}</button>`).join('');
    $('#R').innerHTML = R.map((x, k) => { const from = Object.keys(link).find(l => link[l] === k); return `<button class="btn" data-k="${k}">${from != null ? tag(+from) + '. ' : ''}${E(x)}</button>`; }).join('');
    $('#L').querySelectorAll('button').forEach(b => b.onclick = () => { if (locked) return; selL = +b.dataset.k; draw(); });
    $('#R').querySelectorAll('button').forEach(b => b.onclick = () => { if (locked || selL == null) return; for (const l in link) if (link[l] === +b.dataset.k) delete link[l]; link[selL] = +b.dataset.k; selL = null; draw(); });
    const c = $('#chk'); c.disabled = Object.keys(link).length < L.length;
    if (!c.disabled) c.onclick = () => { locked = true; ui.submit(L.map((x, k) => x + ' = ' + R[link[k]]).join('; ')); };
  };
  const update = next => {
    cur = next;
    const a = cur.a || {}, pairs = Array.isArray(a.pairs) ? a.pairs : [];
    $('#q').textContent = a.instruction || (cur.streaming ? 'Preparing matching task\u2026' : 'Match each word with its meaning');
    if (cur.streaming) {
      $('#mstat').textContent = pairs.length ? `Loading pairs (${pairs.length})\u2026` : 'Loading pairs\u2026';
      return;
    }
    if (!built) {
      built = true;
      $('#mstat').remove();
      L = App.shuffle(pairs.map(p => p.a));
      R = App.shuffle(pairs.map(p => p.b));
      draw();
    }
  };
  update(q);
  return { update };
};
