// oilShop.js — buying oil: 25 banked charts for 40 oil, at a lit beacon.
// The price is fixed and printed: 25 spendable for 40 oil, no haggling,
// no surge pricing. Buying is a spend event in the run ledger —
// spendable falls by 25, bankedTotal does not move, because a purchase
// spends what you can spend, never what you have banked. You cannot buy
// oil you cannot afford, oil past a full tank, or oil anywhere but
// docked at a lit beacon.
(function registerOilShop(BOB) {
  var PRICE = 25;
  var AMOUNT = 40;

  function canBuy(state) {
    var ship = state.ship || {};
    if (!ship.docked) return { ok: false, reason: 'DOCK AT A LIT BEACON FIRST' };
    var spendable = 0;
    if (state.runLedger && state.runLedger.totals) spendable = state.runLedger.totals.spendable || 0;
    else spendable = state.banked || 0;
    if (spendable < PRICE) return { ok: false, reason: 'NEED 25 BANKED — YOU CAN SPEND ' + spendable };
    var oil = state.oil || {};
    if ((oil.current || 0) >= (oil.max || 100)) return { ok: false, reason: 'TANK ALREADY FULL' };
    return { ok: true, reason: '' };
  }

  function buyOil(state) {
    var check = canBuy(state);
    if (!check.ok) return { ok: false, reason: check.reason };
    var added = 0;
    if (BOB.OilTank) {
      added = BOB.OilTank.addOil(state, AMOUNT);
    } else if (state.oil) {
      added = Math.min((state.oil.max || 100) - (state.oil.current || 0), AMOUNT);
      state.oil.current = (state.oil.current || 0) + added;
    }
    if (state.stats) {
      state.stats.oilBought = (state.stats.oilBought || 0) + added;
    }
    if (state.oilTelemetry) {
      state.oilTelemetry.purchases = (state.oilTelemetry.purchases || 0) + 1;
      state.oilTelemetry.totalBought = (state.oilTelemetry.totalBought || 0) + added;
    }
    return { ok: true, price: PRICE, amount: added, oil: (state.oil && state.oil.current) || 0 };
  }

  BOB.register('OilShop', {
    buyOil: buyOil,
    canBuy: canBuy,
    PRICE: PRICE,
    AMOUNT: AMOUNT
  });
})(window.BOB);
