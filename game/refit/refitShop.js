// refitShop.js — buying refits at a lit beacon.
// Rules, all enforced here and nowhere else: a refit costs banked charts
// (spendable, not the lifetime total — buying never shrinks what you have
// banked); a tier requires the tier below it in the same line; a refit can
// only be bought once; a refit can only be bought while docked at a lit
// beacon. A purchase is a spend event in the run ledger, so the debrief's
// "spent" line is a sum of real purchases. The effect lands on
// state.refits.tiers, which the engine, tank, scanner and hull all read.
(function registerRefitShop(BOB) {
  function spendable(state) {
    if (state.runLedger && state.runLedger.totals) return state.runLedger.totals.spendable || 0;
    return state.banked || 0;
  }

  function canBuy(state, refitId) {
    var refit = BOB.RefitCatalog.getById(refitId);
    if (!refit) return { ok: false, reason: 'no such refit' };
    var installed = (state.refits && state.refits.installedIds) || [];
    if (installed.indexOf(refitId) >= 0) return { ok: false, reason: 'already installed' };
    if (refit.tier > 1) {
      var prevId = refit.line + '-' + (refit.tier - 1);
      if (installed.indexOf(prevId) < 0) return { ok: false, reason: 'needs ' + prevId + ' first' };
    }
    if (state.ship && !state.ship.docked) return { ok: false, reason: 'dock at a lit beacon first' };
    if (spendable(state) < refit.price) {
      return { ok: false, reason: 'needs ' + refit.price + ' — you can spend ' + spendable(state) };
    }
    return { ok: true, reason: '' };
  }

  function applyEffect(state, refit) {
    if (!state.refits) return;
    if (!state.refits.tiers) state.refits.tiers = { engine: 0, tank: 0, scanner: 0, hull: 0 };
    state.refits.tiers[refit.line] = Math.max(state.refits.tiers[refit.line] || 0, refit.tier);
    if (refit.line === 'tank' && state.oil) {
      var cap = 100 + (state.refits.tiers.tank === 1 ? 25 : state.refits.tiers.tank === 2 ? 50 : state.refits.tiers.tank >= 3 ? 100 : 0);
      state.oil.max = cap;
    }
    if (BOB.RefitEffects && typeof BOB.RefitEffects.apply === 'function') {
      try { BOB.RefitEffects.apply(state, refit); } catch (err) { /* effect is best-effort; tiers already landed */ }
    }
  }

  function buyRefit(state, refitId) {
    var check = canBuy(state, refitId);
    if (!check.ok) return { ok: false, reason: check.reason, refitId: refitId };
    var refit = BOB.RefitCatalog.getById(refitId);
    if (!state.refits) state.refits = { tiers: { engine: 0, tank: 0, scanner: 0, hull: 0 }, installedIds: [], history: [] };
    state.refits.installedIds.push(refitId);
    if (!state.refits.history) state.refits.history = [];
    state.refits.history.push({ refitId: refitId, price: refit.price, sol: (state.clock && state.clock.sol) || 1 });
    applyEffect(state, refit);
    if (state.runLedger && BOB.RunLedger && typeof BOB.RunLedger.record === 'function') {
      BOB.RunLedger.record(state, {
        kind: 'spend',
        source: 'refit',
        refitId: refitId,
        amount: refit.price,
        sol: (state.clock && state.clock.sol) || 1,
        systemId: state.currentSystemId || null,
        label: 'REFIT: ' + refit.name + ' -' + refit.price
      });
    }
    if (state.stats) {
      state.stats.refitsBought = (state.stats.refitsBought || 0) + 1;
    }
    if (BOB.Events && typeof BOB.Events.emit === 'function') {
      try { BOB.Events.emit('refitBuy', { refitId: refitId, price: refit.price }); } catch (err) { /* event is best-effort */ }
    }
    return { ok: true, refitId: refitId, price: refit.price, name: refit.name };
  }

  function installedCount(state) {
    return ((state.refits && state.refits.installedIds) || []).length;
  }

  BOB.register('RefitShop', {
    buyRefit: buyRefit,
    canBuy: canBuy,
    installedCount: installedCount
  });
})(window.BOB);
