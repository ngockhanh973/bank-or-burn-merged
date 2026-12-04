(function (BOB) {
  'use strict';

  function classifyJumpBand(fromSys, toSys) {
    var d = BOB.Math2D.dist(fromSys.mapX, fromSys.mapY, toSys.mapX, toSys.mapY);
    if (d <= 0.25) return 'near';
    if (d <= 0.48) return 'mid';
    return 'far';
  }

  function computeJumpPrice(state, fromSys, toSys) {
    var band = classifyJumpBand(fromSys, toSys);
    var cfg = BOB.CONST.BURN_COSTS[band];
    var engineMod = BOB.RefitEffects ? BOB.RefitEffects.getOilBurnMultiplier(state.refits) : 1.0;
    var oilCost = Math.max(3, Math.round(cfg.oil * engineMod));
    var canAffordCharts = BOB.ChainHold.hasChartsForBurn(state.chain, cfg.charts);
    var canAffordOil = state.oil.current >= oilCost;

    return {
      band: band,
      label: cfg.label,
      chartsCost: cfg.charts,
      oilCost: oilCost,
      solCost: cfg.solFraction,
      canAffordCharts: canAffordCharts,
      canAffordOil: canAffordOil,
      canJump: canAffordCharts && canAffordOil,
      reason: !canAffordCharts
        ? 'NEED ' + cfg.charts + ' CHART' + (cfg.charts > 1 ? 'S' : '') + ' IN HOLD'
        : !canAffordOil
        ? 'NEED ' + oilCost + ' OIL'
        : 'READY'
    };
  }

  BOB.register('JumpCost', {
    classifyJumpBand: classifyJumpBand,
    computeJumpPrice: computeJumpPrice
  });
})(window.BOB);
