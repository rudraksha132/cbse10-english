window.App = window.App || {};
window.$ = s => document.querySelector(s);
App.player = {
  start() { const s = App.session; s.reset(); s.P[0] = App.pipeline.prepare(0); s.P[0].catch(() => {}); this.show(); },
  async show() {
    const s = App.session; let q;
    $('#app').innerHTML = `<div class="spin" role="status"></div><p class="mute" style="text-align:center">${s.i ? 'Next question' : 'Choosing your first question'}</p>`;
    try { q = await s.P[s.i]; } catch (e) { return App.screens.error(e, () => { s.P[s.i] = App.pipeline.prepare(s.i); s.P[s.i].catch(() => {}); this.show(); }); }
    if (q.done) return App.screens.report(q.plan.summary);
    App.widgets[App.formats[q.f].kind](q, this.api(q));
  },
  api(q) {
    const s = App.session, E = App.esc, self = this;
    const arm = fn => { const b = $('#chk'); b.disabled = false; b.onclick = fn; };
    return {
      arm,
      shell(inner, label) {
        $('#app').innerHTML = `<div class="top"><button class="btn" id="quit" style="padding:6px 12px">Quit</button><span class="mute">Question ${s.i + 1}</span></div>
          ${q.plan.reason ? `<p class="mute">${E(q.plan.reason)}</p>` : ''}${inner}
          <div class="foot" id="foot"><div><div class="fb" id="fb" aria-live="polite"></div><button class="btn go" id="chk" disabled>${label || 'Check'}</button></div></div>`;
        $('#quit').onclick = () => App.screens.report('');
      },
      async submit(answer, mark) {
        const b = $('#chk'); b.disabled = true; b.textContent = 'Checking';
        let g;
        try { g = await App.grade(q, answer); }
        catch (e) { b.disabled = false; b.textContent = 'Check'; arm(() => this.submit(answer, mark)); $('#fb').textContent = e.message; return; }
        const ok = !!g.correct, rec = { fmt: q.f, topic: q.plan.topic, difficulty: q.plan.difficulty, score: g.score, skill: g.skill };
        App.store.hist.push(rec); s.log.push(rec); App.store.save();
        s.P[s.i + 1] = App.pipeline.prepare(s.i + 1); s.P[s.i + 1].catch(() => {}); // prefetch while the student reads feedback
        if (mark) mark(ok);
        App.feedback.show(g, q, ok);
        b.disabled = false; b.textContent = 'Continue'; b.onclick = () => { s.i++; self.show(); }; b.focus();
      }
    };
  }
};
