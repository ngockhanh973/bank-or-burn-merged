(function (BOB) {
  'use strict';

  function executeJumpToSystem(state, targetSystemId) {
    var fromSys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var toSys = BOB.GameState.getSystemById(state, targetSystemId);
    if (!toSys || toSys.id === fromSys.id) {
      return { ok: false, reason: 'ALREADY IN SYSTEM' };
    }

    var price = BOB.JumpCost.computeJumpPrice(state, fromSys, toSys);
    if (!price.canJump) {
      return { ok: false, reason: price.reason };
    }

    var oilBefore = state.oil.current;
    var burnRes = BOB.ChainHold.burnChartsFromHold(state.chain, price.chartsCost);
    if (!burnRes.ok) {
      return { ok: false, reason: 'INSUFFICIENT CHARTS IN HOLD' };
    }

    state.oil.current = Math.max(0, state.oil.current - price.oilCost);
    state.stats.oilSpent += price.oilCost;
    state.stats.chartsBurned += price.chartsCost;
    state.stats.jumpsCount += 1;
    state.onboarding.hasJumped = true;

    BOB.BurnLedger.recordJump(state.burnLedger, {
      sol: state.clock.sol,
      fromId: fromSys.id,
      fromName: fromSys.name,
      toId: toSys.id,
      toName: toSys.name,
      chartsBurned: price.chartsCost,
      valueBurned: burnRes.valueBurned,
      oilBefore: Math.round(oilBefore),
      oilAfter: Math.round(state.oil.current),
      oilCost: price.oilCost,
      fogTier: toSys.currentFogTier,
      band: price.band
    });

    BOB.TelemetryRecorder.recordJump(state.telemetry, {
      sol: state.clock.sol,
      toName: toSys.name,
      fogTier: toSys.currentFogTier,
      oilBefore: Math.round(oilBefore),
      oilAfter: Math.round(state.oil.current),
      chartsBurned: price.chartsCost,
      chainLevel: state.chain.level
    });

    BOB.SolClock.advanceSolFraction(state.clock, price.solCost, state);
    if (state.mode === 'debrief') {
      return { ok: true, endedByLongDark: true };
    }

    BOB.GameState.enterSystem(state, toSys.id, false);
    BOB.GameState.setMode(state, 'play');
    BOB.BurnEffects.spawnJumpBurst(state.burnEffects, state.ship.x, state.ship.y, price.chartsCost);
    BOB.Camera.triggerShake(state.camera, 6.5, 0.28);

    BOB.DiscoveryLog.addEntry(state.discoveryLog, {
      sol: state.clock.sol,
      systemName: toSys.name,
      text: 'S' + state.clock.sol + ' Burned ' + price.chartsCost + ' chart' + (price.chartsCost > 1 ? 's' : '') + ' -> ' + toSys.name + ' (T' + toSys.currentFogTier + ')',
      type: 'jump'
    });

    BOB.Events.emit('burnJump', {
      state: state,
      fromSys: fromSys,
      toSys: toSys,
      price: price,
      valueBurned: burnRes.valueBurned
    });

    return { ok: true, toSys: toSys, price: price };
  }

  function executeRouteIndex(state, idx) {
    var route = state.candidateRoutes[idx];
    if (!route) return { ok: false, reason: 'NO ROUTE' };
    return executeJumpToSystem(state, route.toSystemId);
  }

  BOB.register('BurnExecutor', {
    executeJumpToSystem: executeJumpToSystem,
    executeRouteIndex: executeRouteIndex
  });
})(window.BOB);
