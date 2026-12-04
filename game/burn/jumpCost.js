// jumpCost.js — what a jump burns: charts from the hold, oil from the tank.
// A jump has two prices, and both are printed before you pay them.
// Charts: 1 near, 2 mid, 3 far — burned from the hold, oldest finds
// first, because a gambler spends the small money first. The engine
// refit cuts the chart cost by 15/30/45%, rounded up, never below 1.
// Oil: 10 near, 7 mid, 5 far — the far jump is cheap on oil because the
// charts do the work, and the engine refit cuts it the same way. A jump
// you cannot afford is refused, with the missing number on the screen —
// never silently, never on credit.
(function registerJumpCost(BOB) {
  var BASE = {
    near: { charts: 1, oil: 10 },
    mid: { charts: 2, oil: 7 },
    far: { charts: 3, oil: 5 }
  };

  function engineMult(state) {
    var tier = 0;
    if (state.refits && state.refits.tiers) tier = state.refits.tiers.engine || 0;
    if (tier >= 3) return 0.55;
    if (tier === 2) return 0.7;
    if (tier === 1) return 0.85;
    return 1;
  }

  function costForBand(band, state) {
    var base = BASE[band] || BASE.near;
    var mult = engineMult(state || {});
    return {
      band: band,
      charts: Math.max(1, Math.ceil(base.charts * mult)),
      oil: Math.max(1, Math.round(base.oil * mult)),
      baseCharts: base.charts,
      baseOil: base.oil,
      engineMult: mult
    };
  }

  function costForRoute(route, state) {
    var band = (route && route.band) || 'near';
    var cost = costForBand(band, state);
    cost.routeId = route ? route.id : null;
    cost.destName = route ? route.destName : null;
    return cost;
  }

  function canAfford(state, route) {
    var cost = costForRoute(route, state);
    var hold = (state.chain && state.chain.totalHoldValue) || 0;
    var oil = (state.oil && state.oil.current) || 0;
    if (hold < cost.charts) return { ok: false, reason: 'NEED ' + cost.charts + ' CHARTS IN HOLD TO BURN — HOLD HAS ' + hold, cost: cost };
    if (oil < cost.oil) return { ok: false, reason: 'NEED ' + cost.oil + ' OIL — TANK HAS ' + oil, cost: cost };
    return { ok: true, reason: '', cost: cost };
  }

  BOB.register('JumpCost', {
    costForBand: costForBand,
    costForRoute: costForRoute,
    canAfford: canAfford,
    BASE: BASE
  });
})(window.BOB);
