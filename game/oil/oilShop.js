(function (BOB) {
  'use strict';

  function canBuyOil(state) {
    var cost = BOB.CONST.OIL_BUY_COST_BANKED;
    var needRoom = state.oil.current < state.oil.max - 0.5;
    return state.banked >= cost && needRoom;
  }

  function buyOil(state) {
    var cost = BOB.CONST.OIL_BUY_COST_BANKED;
    if (state.banked < cost) {
      return { ok: false, reason: 'NEED ' + cost + ' BANKED' };
    }
    if (state.oil.current >= state.oil.max - 0.5) {
      return { ok: false, reason: 'TANK FULL' };
    }

    state.banked -= cost;
    var gained = BOB.OilTank.addOil(state.oil, BOB.CONST.OIL_BUY_AMOUNT);
    state.stats.oilBought += Math.round(gained);
    BOB.OilTelemetry.recordPurchase(state.oilTelemetry, state.clock.sol, Math.round(gained), cost);

    BOB.DiscoveryLog.addEntry(state.discoveryLog, {
      sol: state.clock.sol,
      systemName: BOB.GameState.getSystemById(state, state.currentSystemId).name,
      text: 'S' + state.clock.sol + ' Bought +' + Math.round(gained) + ' oil (-' + cost + ' banked)',
      type: 'oil'
    });

    BOB.BankChime.playRefit();
    return { ok: true, gained: Math.round(gained), cost: cost };
  }

  BOB.register('OilShop', {
    canBuyOil: canBuyOil,
    buyOil: buyOil
  });
})(window.BOB);
