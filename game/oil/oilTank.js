// oilTank.js — the tank: 100 oil, 1 a second, no surprises.
// The tank holds oil, burns it at 1 per second of thrust, and tells the
// truth about itself: current, max, low (22), critical (10), empty.
// Refits raise the max (+20/+40/+60 by tank tier, audited 951c6e8f). The
// Engineer crew trait cuts the burn 15% while the chain is x5 or higher.
// consumeOil returns what was actually burned; addOil caps at the max.
// The tank never goes negative and never overflows — the numbers on the
// top bar are these numbers.
(function registerOilTank(BOB) {
  function tankMaxFor(state) {
    var tier = 0;
    if (state && state.refits && state.refits.tiers) tier = state.refits.tiers.tank || 0;
    return 100 + (tier === 1 ? 20 : tier === 2 ? 40 : tier >= 3 ? 60 : 0);
  }

  function createTank(state) {
    var max = tankMaxFor(state || {});
    return {
      current: max,
      max: max,
      burnRate: 1,
      lowWarn: 22,
      critical: 10,
      empty: false
    };
  }

  function burnMultiplier(state) {
    if (BOB.CrewTraits && typeof BOB.CrewTraits.oilBurnMult === 'function') {
      try { return BOB.CrewTraits.oilBurnMult(state); } catch (err) { /* trait is best-effort */ }
    }
    var mult = 1;
    if (!state) return mult;
    var chain = state.chain || {};
    if ((chain.level || 0) >= 5 && state.crew) {
      var members = state.crew.members || [];
      for (var i = 0; i < members.length; i++) {
        if (members[i].id === 'engineer') mult = 0.85;
      }
    }
    return mult;
  }

  function syncCapacity(state, baseMax, tankTier) {
    if (!state || !state.oil) return;
    var tier = typeof tankTier === 'number' ? tankTier : ((state.refits && state.refits.tiers && state.refits.tiers.tank) || 0);
    var base = typeof baseMax === 'number' ? baseMax : 100;
    state.oil.max = base + (tier === 1 ? 20 : tier === 2 ? 40 : tier >= 3 ? 60 : 0);
    if (state.oil.current > state.oil.max) state.oil.current = state.oil.max;
    syncFlags(state.oil);
  }

  function syncFlags(oil) {
    if (!oil) return oil;
    oil.lowWarn = 22;
    oil.critical = 10;
    oil.empty = (oil.current || 0) <= 0;
    return oil;
  }

  function consumeOil(state, amount, dt) {
    var oil = (state && state.oil) || null;
    if (!oil) return 0;
    var perSec = typeof amount === 'number' ? amount : 1;
    var step = typeof dt === 'number' && dt > 0 ? dt : 1;
    var burn = perSec * burnMultiplier(state) * step;
    var actual = Math.min(oil.current || 0, burn);
    oil.current = Math.max(0, (oil.current || 0) - burn);
    syncFlags(oil);
    return actual;
  }

  function addOil(state, amount) {
    var oil = (state && state.oil) || null;
    if (!oil) return 0;
    var add = Math.min((oil.max || 100) - (oil.current || 0), amount || 0);
    oil.current = (oil.current || 0) + Math.max(0, add);
    syncFlags(oil);
    return Math.max(0, add);
  }

  BOB.register('OilTank', {
    createTank: createTank,
    syncCapacity: syncCapacity,
    syncFlags: syncFlags,
    consumeOil: consumeOil,
    addOil: addOil,
    tankMaxFor: tankMaxFor,
    burnMultiplier: burnMultiplier
  });
})(window.BOB);
