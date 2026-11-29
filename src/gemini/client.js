window.App = window.App || {};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const isAbort = e => e?.name === 'AbortError';

// Tolerant partial-JSON parser for streaming structured responses.
App.parsePartialJson = function (raw) {
  if (!raw) return null;
  const s = raw.trimStart();
  if (s[0] !== '{' && s[0] !== '[') return null;

  const close = str => {
    let inStr = false, esc = false;
    const stack = [];
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (inStr) {
        if (esc) esc = false;
        else if (c === '\\') esc = true;
        else if (c === '"') inStr = false;
      } else {
        if (c === '"') inStr = true;
        else if (c === '{' || c === '[') stack.push(c);
        else if (c === '}' || c === ']') stack.pop();
      }
    }
    let out = str;
    if (inStr) {
      if (esc) out = out.slice(0, -1);
      out += '"';
    }
    out = out.replace(/,\s*$/, '');
    while (stack.length) out += stack.pop() === '{' ? '}' : ']';
    return out;
  };

  let cur = s;
  for (let i = 0; i < 4; i++) {
    try { return JSON.parse(close(cur)); } catch {}
    const next = cur
      .replace(/,\s*"(?:[^"\\]|\\.)*"?\s*:?\s*$/, '')
      .replace(/\{\s*"(?:[^"\\]|\\.)*"?\s*:?\s*$/, '{')
      .replace(/:\s*[^"{\[\d\-tfn][^,}\]]*$/, ':null')
      .replace(/,\s*$/, '');
    if (next === cur) break;
    cur = next;
  }
  return null;
};

// Forced function call. Backoff on 429/5xx, no retry on 4xx config errors or aborts.
App.tool = async function (fn, text, signal) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(CONFIG.model)}:generateContent`;
  let err;
  for (let t = 0; t < 3; t++) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try {
      const r = await fetch(url, { method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': CONFIG.apiKey },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: App.prompts.SYS }] }, contents: [{ role: 'user', parts: [{ text }] }],
          tools: [{ functionDeclarations: [fn] }], toolConfig: { functionCallingConfig: { mode: 'ANY', allowedFunctionNames: [fn.name] } } }) });
      if (r.status === 429 || r.status >= 500) throw Object.assign(new Error('Gemini busy (' + r.status + ')'), { retry: true });
      if (!r.ok) throw new Error('Gemini returned ' + r.status + (r.status === 400 || r.status === 403 ? '. Check the API key and model name.' : ''));
      const a = (await r.json()).candidates?.[0]?.content?.parts?.find(p => p.functionCall)?.functionCall?.args;
      if (!a) throw Object.assign(new Error('Gemini sent no tool call'), { retry: true });
      return a;
    } catch (e) { err = e; if (isAbort(e) || signal?.aborted || (!e.retry && !(e instanceof TypeError))) break; await sleep(700 * 2 ** t + Math.random() * 300); }
  }
  throw err;
};

// Streaming JSON-schema call over SSE; emits partial objects via onPartial as tokens arrive.
App.streamTool = async function (fn, text, onPartial, signal) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(CONFIG.model)}:streamGenerateContent?alt=sse`;
  let err;
  for (let t = 0; t < 3; t++) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try {
      const r = await fetch(url, { method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': CONFIG.apiKey },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: App.prompts.SYS }] }, contents: [{ role: 'user', parts: [{ text }] }],
          generationConfig: { responseMimeType: 'application/json', responseSchema: fn.parameters } }) });
      if (r.status === 429 || r.status >= 500) throw Object.assign(new Error('Gemini busy (' + r.status + ')'), { retry: true });
      if (!r.ok) throw new Error('Gemini returned ' + r.status + (r.status === 400 || r.status === 403 ? '. Check the API key and model name.' : ''));
      if (!r.body?.getReader) return await App.tool(fn, text, signal);

      const reader = r.body.getReader(), dec = new TextDecoder();
      let buf = '', raw = '', lastJson = '';
      const emit = () => {
        if (!onPartial) return;
        const p = App.parsePartialJson(raw);
        if (p && typeof p === 'object') {
          const j = JSON.stringify(p);
          if (j !== lastJson) { lastJson = j; onPartial(p); }
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          try {
            const chunk = JSON.parse(payload);
            const parts = chunk.candidates?.[0]?.content?.parts;
            if (Array.isArray(parts)) {
              let added = false;
              for (const pt of parts) if (pt.text) { raw += pt.text; added = true; }
              if (added) emit();
            }
          } catch {}
        }
      }
      if (buf.startsWith('data:')) {
        try {
          const chunk = JSON.parse(buf.slice(5).trim());
          for (const pt of chunk.candidates?.[0]?.content?.parts || []) if (pt.text) raw += pt.text;
        } catch {}
      }
      if (!raw.trim()) throw Object.assign(new Error('Gemini sent empty stream'), { retry: true });
      try { return JSON.parse(raw); } catch {
        const repaired = App.parsePartialJson(raw);
        if (repaired) return repaired;
        throw Object.assign(new Error('Gemini sent invalid JSON'), { retry: true });
      }
    } catch (e) { err = e; if (isAbort(e) || signal?.aborted || (!e.retry && !(e instanceof TypeError))) break; await sleep(700 * 2 ** t + Math.random() * 300); }
  }
  throw err;
};
