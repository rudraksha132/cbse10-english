window.App = window.App || {};
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Forced function call. Backoff on 429/5xx, no retry on 4xx config errors.
App.tool = async function (fn, text) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(CONFIG.model)}:generateContent`;
  let err;
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': CONFIG.apiKey },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: App.prompts.SYS }] }, contents: [{ role: 'user', parts: [{ text }] }],
          tools: [{ functionDeclarations: [fn] }], toolConfig: { functionCallingConfig: { mode: 'ANY', allowedFunctionNames: [fn.name] } } }) });
      if (r.status === 429 || r.status >= 500) throw Object.assign(new Error('Gemini busy (' + r.status + ')'), { retry: true });
      if (!r.ok) throw new Error('Gemini returned ' + r.status + (r.status === 400 || r.status === 403 ? '. Check the API key and model name.' : ''));
      const a = (await r.json()).candidates?.[0]?.content?.parts?.find(p => p.functionCall)?.functionCall?.args;
      if (!a) throw Object.assign(new Error('Gemini sent no tool call'), { retry: true });
      return a;
    } catch (e) { err = e; if (!e.retry && !(e instanceof TypeError)) break; await sleep(700 * 2 ** t + Math.random() * 300); }
  }
  throw err;
};
