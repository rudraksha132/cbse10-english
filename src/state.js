window.App = window.App || {};
App.store = {
  hist: [],
  load() { try { this.hist = JSON.parse(localStorage.getItem('c10.hist') || '[]'); } catch { this.hist = []; } },
  save() { try { localStorage.setItem('c10.hist', JSON.stringify(this.hist.slice(-60))); } catch {} }
};
App.session = {
  log: [], i: 0, P: [], plans: [], run: 0, ac: null,
  abort() { if (this.ac) { this.ac.abort(); this.ac = null; } },
  reset() { this.abort(); this.log = []; this.i = 0; this.P = []; this.plans = []; this.run++; }
};
App.esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
App.shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
