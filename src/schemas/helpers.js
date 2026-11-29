window.App = window.App || {};
App.s = {
  str: { type: 'string' }, int: { type: 'integer' }, bool: { type: 'boolean' },
  list: t => ({ type: 'array', items: { type: t } }),
  obj: (p, r) => ({ type: 'object', properties: p, required: r || Object.keys(p) })
};
App.formats = {}; // format id -> { section, kind, ask, fn, validate }
App.distinct = a => new Set(a.map(x => String(x).trim().toLowerCase())).size === a.length;
