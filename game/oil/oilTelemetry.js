(function (BOB) {
  'use strict';

  function createTelemetry() {
    return {
      dryTimer: 0,
      purchases: [],
      lowOilAlerts: 0
    };
  }

  function recordPurchase(tel, sol, amount, cost) {
    tel.purchases.push({ sol: sol, amount: amount, cost: cost });
  }

  function estimateSafeOilMargin(state) {
    var nearest = BOB.BeaconRouteHint.findNearestLitBeacon(state);
    if (!nearest) return 20;
    if (nearest.systemId === state.currentSystemId && state.localBeacon) {
      var d = BOB.Math2D.dist(state.ship.x, state.ship.y, state.localBeacon.x, state.localBeacon.y);
      return Math.max(4, Math.ceil(d / 180));
    }
    return Math.max(12, nearest.oilEstimate || 16);
  }

  BOB.register('OilTelemetry', {
    createTelemetry: createTelemetry,
    recordPurchase: recordPurchase,
    estimateSafeOilMargin: estimateSafeOilMargin
  });
})(window.BOB);
