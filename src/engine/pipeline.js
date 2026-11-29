window.App = window.App || {};
// Plan all slots in 0ms and stream the entire session in one Gemini prompt, resolving each slot progressively.
App.pipeline = {
  _wrap(onUpdate) {
    const subs = new Set();
    if (typeof onUpdate === 'function') subs.add(onUpdate);
    let latest = null, settled = false, resolve, reject;
    const p = new Promise((res, rej) => { resolve = res; reject = rej; });
    const emit = state => {
      latest = state;
      for (const fn of subs) try { fn(state); } catch {}
    };
    p.subscribe = fn => {
      if (typeof fn !== 'function') return () => {};
      if (latest && !settled) try { fn(latest); } catch {}
      subs.add(fn);
      return () => subs.delete(fn);
    };
    return { p, emit, isSettled: () => settled, settle(val) { settled = true; resolve(val); }, fail(err) { settled = true; reject(err); } };
  },

  prepareAll(signal) {
    const n = App.LIMITS.max, plans = [], slots = [];
    for (let k = 0; k < n; k++) {
      const plan = App.planner.pick(k).plan;
      plans.push(plan);
      const s = this._wrap();
      s.emit({ phase: 'plan', done: false, f: plan.format, plan, a: {} });
      slots.push(s);
    }

    const fallbackSlot = k => {
      const plan = plans[k], s = slots[k];
      if (s.isSettled()) return;
      if (signal?.aborted) return s.fail(new DOMException('Aborted', 'AbortError'));
      App.generate(plan, partialA => {
        if (!s.isSettled()) s.emit({ phase: 'stream', done: false, f: plan.format, plan, a: partialA });
      }, signal).then(q => s.settle(q), err => s.fail(err));
    };

    App.generateBatch(
      plans,
      (k, a) => {
        if (!slots[k].isSettled()) slots[k].emit({ phase: 'stream', done: false, f: plans[k].format, plan: plans[k], a: a || {} });
      },
      (k, a) => {
        if (slots[k].isSettled()) return;
        const plan = plans[k], F = App.formats[plan.format];
        if (a && F.validate(a)) slots[k].settle({ done: false, f: plan.format, a, plan });
        else fallbackSlot(k);
      },
      signal
    ).catch(err => {
      const aborted = err?.name === 'AbortError' || signal?.aborted;
      for (let k = 0; k < n; k++) {
        if (slots[k].isSettled()) continue;
        if (aborted) slots[k].fail(err);
        else fallbackSlot(k);
      }
    });

    return slots.map(s => s.p);
  },

  prepare(idx, onUpdate, signal) {
    const s = this._wrap(onUpdate);
    (async () => {
      const excl = []; let err;
      for (let t = 0; t < 2; t++) {
        const r = await App.planner.next(idx, excl);
        if (r.done) return s.settle(r);
        s.emit({ phase: 'plan', done: false, f: r.plan.format, plan: r.plan, a: {} });
        try {
          const q = await App.generate(r.plan, partialA => {
            s.emit({ phase: 'stream', done: false, f: r.plan.format, plan: r.plan, a: partialA });
          }, signal);
          return s.settle(q);
        } catch (e) {
          err = e;
          if (e?.name === 'AbortError' || signal?.aborted) break;
          excl.push(r.plan.format);
        }
      }
      s.fail(err);
    })();
    return s.p;
  }
};
