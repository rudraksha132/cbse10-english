(() => { const { str, obj } = App.s;
App.formats.match = { section: 'grammar', kind: 'match',
  validate: a => Array.isArray(a.pairs) && a.pairs.length >= 3 && a.pairs.every(p => p.a && p.b) && App.distinct(a.pairs.map(p => p.a)) && App.distinct(a.pairs.map(p => p.b)),
  ask: '4-5 pairs: advanced Class 10 words (a) with simple meanings (b).',
  fn: { name: 'make_match_pairs', description: 'Word-meaning matching.', parameters: obj({ instruction: str, pairs: { type: 'array', items: obj({ a: str, b: str }) } }) } };
})();
