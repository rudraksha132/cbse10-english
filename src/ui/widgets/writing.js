window.App = window.App || {};
App.widgets = App.widgets || {};
App.widgets.write = (q, ui) => {
  const a = q.a, E = App.esc;
  ui.shell(`<div class="q">${E(a.task)}</div><p class="mute">About ${E(a.word_limit || 120)} words</p><div class="hint">${(a.hints || []).map(E).join('. ')}</div><textarea id="ta" placeholder="Write as you would in the exam"></textarea><div class="mute" id="wc">0 words</div>`, 'Submit for marking');
  const ta = $('#ta');
  ta.oninput = () => {
    const n = (ta.value.trim().match(/\S+/g) || []).length; $('#wc').textContent = n + ' words';
    const c = $('#chk'); c.disabled = n < 15; c.onclick = () => { ta.readOnly = true; ui.submit(ta.value + `\n(${n} words)`); };
  };
};
