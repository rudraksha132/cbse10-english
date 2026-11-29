window.App = window.App || {};
App.feedback = {
  show(g, q, ok) {
    const E = App.esc, write = App.formats[q.f].kind === 'write';
    const up = Array.isArray(g.upgrades) && g.upgrades.length ? `<ul class="up">${g.upgrades.map(u => `<li><s>${E(u.original)}</s> \u2192 <b>${E(u.better)}</b> <span class="mute">${E(u.why || '')}</span></li>`).join('')}</ul>` : '';
    $('#foot').className = 'foot ' + (ok ? 'ok' : 'no');
    $('#fb').innerHTML = `<b>${ok ? 'Correct' : 'Not quite'}${write ? ', ' + g.score + '/10' : ''}.</b> ${E(g.feedback)}${g.improved ? `<div class="fixed">${E(g.improved)}</div>` : ''}${up}`;
  }
};
