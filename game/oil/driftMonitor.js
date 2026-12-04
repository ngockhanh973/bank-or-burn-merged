(function (BOB) {
  'use strict';

  function triggerStrand(state, causeCode) {
    if (state.mode === 'stranded' || state.mode === 'debrief') return;

    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var lostLevel = state.chain.level;
    var lostValue = state.chain.totalHoldValue;
    var lostChartsCount = state.chain.hold.length;

    // Build honest causal diagnostic BEFORE resetting hold
    var report = BOB.WhyStranded.buildReport(state, causeCode || 'OIL_DRY');
    state.lastStrandReport = report;

    state.stats.strandsCount += 1;
    state.stats.chartsLostToStrand += lostValue;
    if (!state.stats.worstStrand || lostValue >= state.stats.worstStrand.lostValue) {
      state.stats.worstStrand = {
        sol: state.clock.sol,
        lostValue: lostValue,
        chainLevel: lostLevel,
        fogTier: sys.currentFogTier,
        systemName: sys.name,
        report: report
      };
    }

    BOB.SolArc.addNote(state, state.clock.sol, 'stranded -' + lostValue);
    BOB.ChainBreak.triggerBreak(state.chainBreak, state.chainTrail, lostLevel, lostValue);
    BOB.ChainState.resetChain(state.chain);

    // Pull fog wall sharply across half the frame for visual drama & truthful threat
    state.fogWall.wallScreenFraction = Math.max(state.fogWall.wallScreenFraction, 0.50);
    state.fogWall.distanceAU = 0.0;
    state.ship.vx *= 0.25;
    state.ship.vy *= 0.25;
    state.ship.thrusting = false;
    state.ship.thrustPower = 0;

    BOB.Camera.triggerShake(state.camera, 14, 0.65);
    BOB.GameState.setMode(state, 'stranded');

    BOB.DiscoveryLog.addEntry(state.discoveryLog, {
      sol: state.clock.sol,
      systemName: sys.name,
      text: 'S' + state.clock.sol + ' STRANDED at x' + lostLevel + ' (-' + lostValue + ' charts lost)',
      type: 'strand'
    });

    BOB.Events.emit('strand', {
      state: state,
      lostLevel: lostLevel,
      lostValue: lostValue,
      lostChartsCount: lostChartsCount,
      report: report
    });
  }

  function update(state, dt) {
    if (state.mode !== 'play' || state.ship.docked) {
      state.oilTelemetry.dryTimer = 0;
      return;
    }

    var engulfed = BOB.FogWall.isShipEngulfed(state.fogWall, state.ship, state.camera);
    if (engulfed) {
      triggerStrand(state, 'FOG_WALL');
      return;
    }

    if (state.oil.empty) {
      // Allow drifting into a beacon if already moving right toward it
      if (state.localBeacon && state.localBeacon.status !== 'swallowed') {
        var dBeacon = BOB.Math2D.dist(state.ship.x, state.ship.y, state.localBeacon.x, state.localBeacon.y);
        if (dBeacon <= BOB.CONST.BEACON_DOCK_RADIUS + 20) {
          return;
        }
      }
      state.oilTelemetry.dryTimer += dt;
      if (state.oilTelemetry.dryTimer >= BOB.CONST.STRAND_GRACE_SEC || state.ship.speed < 24) {
        triggerStrand(state, 'OIL_DRY');
      }
    } else {
      state.oilTelemetry.dryTimer = 0;
    }
  }

  function recoverFromStrand(state) {
    var nearest = BOB.BeaconRouteHint.findNearestLitBeacon(state);
    var targetSysId = nearest ? nearest.systemId : state.systems[0].id;
    BOB.ChainBreak.clear(state.chainBreak);
    state.oilTelemetry.dryTimer = 0;

    // Emergency lantern tow costs 0.45 sol and gives emergency reserve oil (55)
    BOB.SolClock.advanceSolFraction(state.clock, 0.45, state);
    if (state.mode === 'debrief') return;

    state.oil.current = Math.min(state.oil.max, 55);
    BOB.OilTank.syncFlags(state.oil);
    BOB.GameState.enterSystem(state, targetSysId, false);
    BOB.GameState.setMode(state, 'play');
  }

  BOB.register('DriftMonitor', {
    triggerStrand: triggerStrand,
    update: update,
    recoverFromStrand: recoverFromStrand
  });
})(window.BOB);
