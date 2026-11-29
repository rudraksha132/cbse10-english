window.App = window.App || {};
// Plan (0ms) then stream question bit-by-bit. If generation fails, replan with that format excluded.
App.pipeline = {
  prepare(idx, onUpdate) {
    const subs = new Set();
    if (typeof onUpdate === 'function') subs.add(onUpdate);
    let latest = null, settled = false;
    const emit = state => {
      latest = state;
      for (const fn of subs) try { fn(state); } catch {}
    };

    const p = (async () => {
      const excl = []; let err;
      for (let t = 0; t < 2; t++) {
        const r = await App.planner.next(idx, excl);
        if (r.done) { settled = true; return r; }
        emit({ phase: 'plan', done: false, f: r.plan.format, plan: r.plan, a: {} });
        try {
          const q = await App.generate(r.plan, partialA => {
            emit({ phase: 'stream', done: false, f: r.plan.format, plan: r.plan, a: partialA });
          });
          settled = true;
          return q;
        } catch (e) {
          err = e;
          excl.push(r.plan.format);
        }
      }
      settled = true;
      throw err;
    })();

    p.subscribe = fn => {
      if (typeof fn !== 'function') return () => {};
      if (latest && !settled) try { fn(latest); } catch {}
      subs.add(fn);
      return () => subs.delete(fn);
    };
    return p;
  }
};
