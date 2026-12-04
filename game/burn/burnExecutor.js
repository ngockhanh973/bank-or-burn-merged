// burnExecutor.js — the jump itself: pay, move, record.
// A jump burns charts from the hold (lowest finds first — a chart is
// one find, so a 3-chart burn removes the 3 cheapest finds) and oil
// from the tank, moves the ship to the destination system, and records
// the burn in the burn ledger and on the event bus — where the run
// ledger picks it up. A jump that cannot be paid is refused with the
// missing number, never taken on credit. The chain survives the jump:
// the level stays, the hold shrinks by the burn, and the gamble goes on
// in a new sky. Far jumps (band far) cost 3 charts and count double in
// the ledger: they are the runs that reach tier 5.
(function registerBurnExecutor(BOB) {
  function executeJump(state, route) {
    if (!state || !route) return { ok: false, reason: 'no route' };
    var check = BOB.JumpCost ? BOB.JumpCost.canAfford(state, route) : { ok: true, cost: { charts: 1, oil: 10 } };
    if (!check.ok) return { ok: false, reason: check.reason, cost: check.cost };
    var cost = check.cost;
    var burned = { burned: 0, removed: [], shortfall: 0 };
    if (BOB.ChainHold) {
      burned = BOB.ChainHold.burnFromHold(state.chain, cost.charts);
    } else if (state.chain) {
      state.chain.totalHoldValue = Math.max(0, (state.chain.totalHoldValue || 0) - cost.charts);
      burned.burned = cost.charts;
    }
    if (state.oil) {
      state.oil.current = Math.max(0, (state.oil.current || 0) - cost.oil);
    }
    var destId = route.destSystemId || route.dest || state.currentSystemId;
    var fromId = state.currentSystemId;
    if (BOB.GameState) {
      try { BOB.GameState.enterSystem(state, destId); } catch (err) { state.currentSystemId = destId; }
    } else {
      state.currentSystemId = destId;
    }
    var dest = BOB.GameState ? BOB.GameState.getSystemById(state, destId) : null;
    if (dest && state.ship) {
      state.ship.x = dest.mapX + 40;
      state.ship.y = dest.mapY - 30;
      state.ship.vx = 0;
      state.ship.vy = 0;
      state.ship.docked = false;
      state.ship.dockedBeaconId = null;
    }
    if (state.stats) {
      state.stats.jumpsCount = (state.stats.jumpsCount || 0) + 1;
      state.stats.chartsBurned = (state.stats.chartsBurned || 0) + cost.charts;
    }
    if (BOB.BurnLedger) {
      try { BOB.BurnLedger.recordBurn(state, route, cost); } catch (err) { /* burn ledger is best-effort */ }
    }
    if (BOB.BurnEffects) {
      try { BOB.BurnEffects.flash(state, route); } catch (err) { /* effects are best-effort */ }
    }
    if (BOB.Events) {
      try {
        BOB.Events.emit('burnJump', {
          chartsBurned: cost.charts,
          oilBurned: cost.oil,
          band: route.band || 'near',
          from: fromId,
          to: destId,
          amount: cost.charts,
          cost: cost.charts
        });
      } catch (err) { /* event is best-effort */ }
    }
    return { ok: true, cost: cost, burned: burned, from: fromId, to: destId };
  }

  BOB.register('BurnExecutor', {
    executeJump: executeJump
  });
})(window.BOB);
