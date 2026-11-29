window.App = window.App || {};
App.widgets = App.widgets || {};
App.widgets.seq = (q, ui) => {
  let cur = q, built = false, bank = [], locked = false;
  const isT = q.f === 'timeline', ans = [], cls = isT ? 'seqlist' : 'tiles';
  ui.shell(`<div class="q" id="q"></div><div class="line ${cls}" id="ans"></div><div class="${cls}" id="bank"></div><p class="mute" id="sstat"></p>`);
  const draw = () => {
    const E = App.esc, mk = arr => arr.map(o => `<button class="btn" data-j="${o.j}">${E(o.x)}</button>`).join('');
    $('#ans').innerHTML = mk(ans); $('#bank').innerHTML = mk(bank.filter(o => !ans.includes(o)));
    $('#ans').querySelectorAll('button').forEach(b => b.onclick = () => { if (locked) return; ans.splice(ans.findIndex(o => o.j == b.dataset.j), 1); draw(); });
    $('#bank').querySelectorAll('button').forEach(b => b.onclick = () => { if (locked) return; ans.push(bank.find(o => o.j == b.dataset.j)); draw(); });
    const c = $('#chk'); c.disabled = !ans.length;
    if (ans.length) c.onclick = () => { locked = true; ui.submit(isT ? ans.map((o, k) => (k + 1) + '. ' + o.x).join(' ') : ans.map(o => o.x).join(' ')); };
  };
  const update = next => {
    cur = next;
    const a = cur.a || {};
    $('#q').textContent = isT
      ? (a.title ? 'Put the events of \u201c' + a.title + '\u201d in order' : 'Put the events of \u201c' + cur.plan.topic + '\u201d in order')
      : (a.instruction || (cur.streaming ? 'Preparing sentence\u2026' : 'Build the sentence'));
    const raw = isT ? (a.events || []) : [...(a.words || []), ...(a.distractors || [])];
    if (cur.streaming) {
      $('#sstat').textContent = raw.length ? `Loading items (${raw.length})\u2026` : 'Loading items\u2026';
      return;
    }
    if (!built) {
      built = true;
      $('#sstat').remove();
      bank = App.shuffle(raw).map((x, j) => ({ x, j }));
      draw();
    }
  };
  update(q);
  return { update };
};
