window.App = window.App || {};
App.widgets = App.widgets || {};
App.widgets.choice = (q, ui) => {
  let cur = q, sel = null;
  ui.shell(`<div class="q" id="q"></div><div class="opts" id="opts"></div>`);
  const update = next => {
    cur = next;
    const a = cur.a || {}, opts = Array.isArray(a.options) ? a.options : [];
    $('#q').textContent = a.question || 'Preparing question\u2026';
    const box = $('#opts');
    while (box.children.length < opts.length) {
      const j = box.children.length, b = document.createElement('button');
      b.className = 'btn'; b.dataset.j = j;
      box.appendChild(b);
    }
    const bs = [...box.children];
    bs.forEach((b, j) => {
      if (b.textContent !== (opts[j] ?? '')) b.textContent = opts[j] ?? '';
      b.disabled = !!cur.streaming;
      b.onclick = cur.streaming ? null : () => {
        if ($('#chk').textContent !== 'Check') return;
        sel = j; bs.forEach(x => x.classList.toggle('sel', x === b));
        ui.arm(() => ui.submit(opts[sel], ok => bs[sel].classList.replace('sel', ok ? 'ok' : 'no')));
      };
    });
  };
  update(q);
  return { update };
};
