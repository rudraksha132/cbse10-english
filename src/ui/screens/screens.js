window.App = window.App || {};
App.screens = {
  home() {
    if (!window.CONFIG || !CONFIG.apiKey || CONFIG.apiKey.startsWith('PASTE')) {
      $('#app').innerHTML = '<h1>API key missing</h1><p class="mute">Open config.js in a text editor and set apiKey.</p>'; return;
    }
    const n = App.store.hist.length;
    $('#app').innerHTML = `<h1>Class 10 English practice</h1><p class="mute">Gemini picks each question, sets the difficulty, marks your answer, suggests sharper wording and ends the session when it has seen enough.${n ? ` It remembers your last ${Math.min(n, 60)} answers.` : ''}</p>
      <div class="foot"><div><button class="btn go" id="go">Begin</button></div></div>`;
    $('#go').onclick = () => App.player.start();
  },
  error(e, retry) {
    $('#app').innerHTML = `<h1>Could not load</h1><p class="mute">${App.esc(e.message)}</p><div class="foot"><div><button class="btn go" id="r">Try again</button></div></div>`;
    $('#r').onclick = retry;
  },
  report(summary) {
    const log = App.session.log, E = App.esc, avg = log.length ? (log.reduce((s, r) => s + r.score, 0) / log.length).toFixed(1) : '-';
    $('#app').innerHTML = `<h1>${log.length ? 'Session done' : 'Stopped'}</h1><p class="mute">${log.length} answered, average ${avg}/10</p>${summary ? `<p>${E(summary)}</p>` : ''}
      ${log.length ? `<table><tr><th>Format</th><th>Topic</th><th>Score</th></tr>${log.map(r => `<tr><td>${E(r.fmt)}</td><td>${E(r.topic)}</td><td>${r.score}/10</td></tr>`).join('')}</table>` : ''}
      <div class="foot"><div><button class="btn go" id="a">Practice again</button></div></div>`;
    $('#a').onclick = () => App.screens.home();
  }
};
