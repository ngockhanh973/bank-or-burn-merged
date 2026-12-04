(function (BOB) {
  'use strict';

  function getStationSummary(state) {
    var b = state.localBeacon;
    var canBankNow = state.chain.totalHoldValue > 0 && b && b.status !== 'swallowed';
    var canBuyOil = BOB.OilShop.canBuyOil(state);
    var nextRefits = BOB.RefitShop.listAllWithStatus(state);
    var forecast = BOB.ForecastEngine.buildForecast(state);
    var dilemma = BOB.DecisionDilemma.buildDilemma(state);

    return {
      beaconName: b ? b.name : 'STAR CHART',
      beaconStatus: b ? b.status : 'remote',
      canBankNow: canBankNow,
      canBuyOil: canBuyOil,
      oilCostBanked: BOB.CONST.OIL_BUY_COST_BANKED,
      oilGainAmount: BOB.CONST.OIL_BUY_AMOUNT,
      refits: nextRefits,
      forecast: forecast,
      dilemma: dilemma
    };
  }

  function performBankOrReturn(state) {
    if (state.localBeacon && state.localBeacon.status !== 'swallowed' && state.chain.totalHoldValue > 0) {
      return BOB.Banking.bankHold(state);
    }
    // If not in a beacon system, route to nearest lit beacon if affordable
    var nearest = BOB.BeaconRouteHint.findNearestLitBeacon(state);
    if (nearest && !nearest.inCurrentSystem) {
      var jumpRes = BOB.BurnExecutor.executeJumpToSystem(state, nearest.systemId);
      if (jumpRes.ok) {
        return { ok: true, jumpedToBeacon: nearest.beacon.name };
      }
      return jumpRes;
    }
    return { ok: false, reason: 'FLY TO BEACON TO BANK' };
  }

  BOB.register('BeaconServices', {
    getStationSummary: getStationSummary,
    performBankOrReturn: performBankOrReturn
  });
})(window.BOB);
