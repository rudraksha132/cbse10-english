window.App = window.App || {};
App.widgets = App.widgets || {};
App.widgets.choice = (q, ui) => {
  const a = q.a; let sel = null;
  ui.shell(`<div class="q">${App.esc(a.question)}</div><div class="opts">${a.options.map((o, j) => `<button class="btn" data-j="${j}">${App.esc(o)}</button>`).join('')}</div>`);
  const bs = [...document.querySelectorAll('[data-j]')];
  bs.forEach(b => b.onclick = () => {
    if ($('#chk').textContent !== 'Check') return;
    sel = +b.dataset.j; bs.forEach(x => x.classList.toggle('sel', x === b));
    ui.arm(() => ui.submit(a.options[sel], ok => bs[sel].classList.replace('sel', ok ? 'ok' : 'no')));
  });
};
