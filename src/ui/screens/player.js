window.App = window.App || {};
window.$ = s => document.querySelector(s);
App.player = {
  _view: 0,
  start() { const s = App.session; s.reset(); this.warm(0, s.run); this.show(); },
  warm(k, run = App.session.run) {
    const s = App.session, max = (App.LIMITS && App.LIMITS.max) || 0;
    if (run !== s.run || k >= max) return null;
    if (!s.P[k]) {
      const p = App.pipeline.prepare(k);
      s.P[k] = p;
      p.then(() => { if (run === s.run && k + 1 < max) this.warm(k + 1, run); }, () => {});
    }
    return s.P[k];
  },
  async show() {
    const s = App.session, view = ++this._view, max = (App.LIMITS && App.LIMITS.max) || 0;
    if (!s.P[s.i]) {
      if (s.i < max) this.warm(s.i, s.run);
      else { s.P[s.i] = App.pipeline.prepare(s.i); s.P[s.i].catch(() => {}); }
    }
    const p = s.P[s.i];
    $('#app').innerHTML = `<div class="spin" role="status"></div><p class="mute" style="text-align:center">${s.i ? 'Next question' : 'Choosing your first question'}</p>`;
    let kind = null, widget = null, cur = null;
    const ui = this.api(() => cur);
    const apply = (u, streaming) => {
      if (this._view !== view || !u || u.done) return;
      cur = u;
      const k = App.formats[u.f]?.kind;
      if (!k) return;
      const payload = { ...u, a: u.a || {}, streaming };
      if (kind !== k) {
        kind = k;
        widget = App.widgets[k](payload, ui);
      } else if (widget && widget.update) {
        widget.update(payload);
      }
    };
    const unsub = typeof p.subscribe === 'function' ? p.subscribe(u => apply(u, true)) : null;
    let q;
    try { q = await p; }
    catch (e) {
      if (unsub) unsub();
      if (this._view !== view) return;
      return App.screens.error(e, () => { s.P[s.i] = null; this.show(); });
    }
    if (unsub) unsub();
    if (this._view !== view) return;
    if (q.done) return App.screens.report(q.plan.summary);
    apply(q, false);
  },
  api(getQ) {
    const s = App.session, E = App.esc, self = this;
    const arm = fn => { const b = $('#chk'); b.disabled = false; b.onclick = fn; };
    return {
      arm,
      shell(inner, label) {
        const q = getQ(), max = App.LIMITS && App.LIMITS.max;
        $('#app').innerHTML = `<div class="top"><button class="btn" id="quit" style="padding:6px 12px">Quit</button><span class="mute qnum">Question ${s.i + 1}${max ? ` / ${max}` : ''}</span></div>
          ${q.plan.reason ? `<p class="mute">${E(q.plan.reason)}</p>` : ''}${inner}
          <div class="foot" id="foot"><div><div class="fb" id="fb" aria-live="polite"></div><button class="btn go" id="chk" disabled>${label || 'Check'}</button></div></div>`;
        $('#quit').onclick = () => { self._view++; s.run++; App.screens.report(''); };
      },
      async submit(answer, mark) {
        const q = getQ(), b = $('#chk'); b.disabled = true; b.textContent = 'Checking';
        let g;
        try { g = await App.grade(q, answer); }
        catch (e) { b.disabled = false; b.textContent = 'Check'; arm(() => this.submit(answer, mark)); $('#fb').textContent = e.message; return; }
        const ok = !!g.correct, rec = { fmt: q.f, topic: q.plan.topic, difficulty: q.plan.difficulty, score: g.score, skill: g.skill };
        App.store.hist.push(rec); s.log.push(rec); App.store.save();
        if (s.i + 1 < ((App.LIMITS && App.LIMITS.max) || 0) && !s.P[s.i + 1]) self.warm(s.i + 1, s.run);
        if (mark) mark(ok);
        App.feedback.show(g, q, ok);
        b.disabled = false; b.textContent = 'Continue'; b.onclick = () => { s.i++; self.show(); }; b.focus();
      }
    };
  }
};
