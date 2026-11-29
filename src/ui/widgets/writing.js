window.App = window.App || {};
App.widgets = App.widgets || {};
App.widgets.write = (q, ui) => {
  let cur = q;
  ui.shell(`<div class="q" id="q"></div><p class="mute" id="wl"></p><div class="hint" id="hints" style="display:none"></div><textarea id="ta" placeholder="Write as you would in the exam"></textarea><div class="mute" id="wc">0 words</div>`, 'Submit for marking');
  const ta = $('#ta');
  const syncSubmit = () => {
    const n = (ta.value.trim().match(/\S+/g) || []).length; $('#wc').textContent = n + ' words';
    const c = $('#chk'); c.disabled = !!cur.streaming || n < 15;
    if (!c.disabled) c.onclick = () => { ta.readOnly = true; ui.submit(ta.value + `\n(${n} words)`); };
  };
  ta.oninput = syncSubmit;
  const update = next => {
    cur = next;
    const a = cur.a || {}, E = App.esc;
    $('#q').textContent = a.task || 'Preparing writing prompt\u2026';
    $('#wl').textContent = a.word_limit ? `About ${a.word_limit} words` : '';
    const hints = Array.isArray(a.hints) ? a.hints.filter(Boolean) : [];
    const hEl = $('#hints');
    if (hints.length) { hEl.style.display = ''; hEl.innerHTML = hints.map(E).join('. '); }
    syncSubmit();
  };
  update(q);
  return { update };
};
