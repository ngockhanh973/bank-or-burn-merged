// oilTelemetry.js — the oil ledger, in plain numbers.
// Oil is the run's second currency: thrust burns 1 per second, a jump
// burns charts instead, and a beacon sells 40 oil for 25 banked charts.
// This module watches the tank and writes the truth down: how much was
// bought, how much was burned, how long the tank has been dry, and how
// many times the low-oil warning fired. The debrief's oil line is a sum
// of these, never a guess — and the strand report reads the dry timer,
// because "oil 0 for 14 seconds" is the whole story of a strand.
(function registerOilTelemetry(BOB) {
  function ensure(state) {
    if (!state.oilTelemetry) {
      state.oilTelemetry = { dryTimer: 0, purchases: 0, lowOilAlerts: 0, totalBurned: 0, totalBought: 0 };
    }
    return state.oilTelemetry;
  }

  function update(state, dt) {
    var tel = ensure(state);
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    var oil = state.oil || {};
    var current = oil.current || 0;
    if (current <= 0) {
      tel.dryTimer = (tel.dryTimer || 0) + step;
    } else if (tel.dryTimer > 0.5) {
      tel.dryTimer = 0;
    }
    if (current <= 22 && !tel._lowLatched) {
      tel._lowLatched = true;
      tel.lowOilAlerts = (tel.lowOilAlerts || 0) + 1;
    } else if (current > 30) {
      tel._lowLatched = false;
    }
    var bought = (state.stats && state.stats.oilBought) || 0;
    if (bought > (tel.totalBought || 0)) {
      tel.purchases = Math.round(bought / 40);
      tel.totalBought = bought;
    }
    return tel;
  }

  function noteBurn(state, amount) {
    var tel = ensure(state);
    tel.totalBurned = (tel.totalBurned || 0) + (amount || 0);
    return tel;
  }

  function summary(state) {
    var tel = ensure(state);
    var oil = state.oil || {};
    var current = oil.current || 0;
    var max = oil.max || 100;
    var status = 'OK';
    if (current <= 0) status = 'DRY — STRAND RISK';
    else if (current <= 10) status = 'CRITICAL';
    else if (current <= 22) status = 'LOW';
    return {
      current: current,
      max: max,
      status: status,
      dryTimerSec: Math.round((tel.dryTimer || 0) * 10) / 10,
      purchases: tel.purchases || 0,
      totalBought: tel.totalBought || 0,
      totalBurned: tel.totalBurned || 0,
      lowOilAlerts: tel.lowOilAlerts || 0,
      line: 'OIL ' + current + '/' + max + ' — ' + status + ' — BOUGHT ' + (tel.totalBought || 0) + ', BURNED ' + Math.round(tel.totalBurned || 0)
    };
  }

  BOB.register('OilTelemetry', {
    update: update,
    noteBurn: noteBurn,
    summary: summary,
    ensure: ensure
  });
})(window.BOB);
