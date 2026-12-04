// loop.js — the run, one tick at a time.
// start(state) begins the frame loop; stepManual(dt) steps it by hand
// (for tests and staged shots — it accepts (state, dt) too). Each tick:
// read the keys, fly the ship, burn the oil, advance the clock, grow
// the fog, ping the scan, pick up what you fly over, strand what runs
// dry, check the win, move the camera, draw the frame. The clock is
// the only deadline: six sols, 720 seconds, and then the Long Dark.
// Time-skip (T) doubles thrust, never the clock — speed costs oil,
// and the fog does not wait for anyone.
(function registerLoop(BOB) {
  var currentState = null;
  var rafId = 0;
  var lastTs = 0;
  var running = false;
  var featTimer = 0;

  function getState() {
    return currentState;
  }

  function handleKeys(state, dt) {
    var Input = BOB.Input;
    if (!Input) return;
    var ship = state.ship || {};
    if (state.mode === 'debrief') {
      if (Input.wasPressed('r')) restartRun(state.seed);
      return;
    }
    if (Input.wasPressed('p') || Input.wasPressed('escape')) {
      if (state.decisionOpen) { state.decisionOpen = false; return; }
      if (state.mode === 'chart') { BOB.GameState.setMode(state, 'play'); return; }
      state.paused = !state.paused;
      return;
    }
    if (state.paused) return;
    if (Input.wasPressed('m')) {
      BOB.GameState.setMode(state, state.mode === 'chart' ? 'play' : 'chart');
      return;
    }
    if (state.mode === 'chart') {
      if (Input.wasPressed('1')) state.selectedRouteIndex = 0;
      if (Input.wasPressed('2')) state.selectedRouteIndex = 1;
      if (Input.wasPressed('3')) state.selectedRouteIndex = 2;
      if (Input.wasPressed('enter')) tryJump(state);
      return;
    }
    if (Input.wasPressed(' ')) tryScan(state);
    if (Input.wasPressed('f')) tryDockToggle(state);
    if (Input.wasPressed('b')) tryBank(state);
    if (Input.wasPressed('o')) tryBuyOil(state);
  }

  function tryScan(state) {
    var ping = state.scanPing || {};
    if ((ping.cooldown || 0) > 0) return;
    if (BOB.ScanPing && typeof BOB.ScanPing.startPing === 'function') {
      try { BOB.ScanPing.startPing(state); } catch (err) { /* scan is best-effort */ }
    }
    if (BOB.PingSound) {
      try { BOB.PingSound.play(state); } catch (err) { /* sound is best-effort */ }
    }
    if (state.onboarding) state.onboarding.hasScanned = true;
  }

  function tryDockToggle(state) {
    var ship = state.ship || {};
    if (ship.docked) {
      if (BOB.Docking && typeof BOB.Docking.undock === 'function') {
        try { BOB.Docking.undock(state); } catch (err) { ship.docked = false; ship.dockedBeaconId = null; }
      } else {
        ship.docked = false;
        ship.dockedBeaconId = null;
      }
      return;
    }
    if (BOB.Docking && typeof BOB.Docking.tryDock === 'function') {
      try { BOB.Docking.tryDock(state); } catch (err) { /* dock is best-effort */ }
    }
  }

  function tryBank(state) {
    var ship = state.ship || {};
    if (!ship.docked) return;
    if (BOB.Banking && typeof BOB.Banking.bankHold === 'function') {
      try {
        BOB.Banking.bankHold(state);
        if (BOB.BankChime) { try { BOB.BankChime.play(state, (state.chain && state.chain.totalHoldValue) || 0); } catch (err) { /* sound is best-effort */ } }
        if (state.onboarding) state.onboarding.hasBankedFirst = true;
      } catch (err) { /* bank is best-effort */ }
    }
  }

  function tryBuyOil(state) {
    var ship = state.ship || {};
    if (!ship.docked) return;
    if (BOB.OilShop && typeof BOB.OilShop.buyOil === 'function') {
      try { BOB.OilShop.buyOil(state); } catch (err) { /* oil shop is best-effort */ }
    }
  }

  function tryJump(state) {
    var route = (state.candidateRoutes || [])[state.selectedRouteIndex || 0];
    if (!route) return;
    if (BOB.BurnExecutor && typeof BOB.BurnExecutor.executeJump === 'function') {
      try { BOB.BurnExecutor.executeJump(state, route); } catch (err) { /* jump is best-effort */ }
    }
    if (state.onboarding) state.onboarding.hasJumped = true;
    BOB.GameState.setMode(state, 'play');
  }

  function stepShip(state, dt) {
    if (BOB.ThrustPhysics && typeof BOB.ThrustPhysics.applyThrust === 'function') {
      try { BOB.ThrustPhysics.applyThrust(state, dt); } catch (err) { /* thrust is best-effort */ }
    }
    var oil = state.oil || {};
    oil.empty = (oil.current || 0) <= 0;
    if (oil.empty) {
      var tel = state.oilTelemetry || {};
      if ((tel.dryTimer || 0) > 5) {
        oil.current = Math.min(oil.max || 100, (oil.current || 0) + 2 * dt);
      }
    }
  }

  function updateProximity(state) {
    var ship = state.ship || {};
    var C = BOB.Constants || {};
    var dockR = C.BEACON_DOCK_RADIUS || 138;
    var nearest = null;
    var nearestD = Infinity;
    for (var i = 0; i < (state.beacons || []).length; i++) {
      var beacon = state.beacons[i];
      if (beacon.status === 'doomed') continue;
      var dx = (ship.x || 0) - (beacon.x || 0);
      var dy = (ship.y || 0) - (beacon.y || 0);
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < nearestD) { nearestD = d; nearest = beacon; }
    }
    ship.nearBeacon = nearest;
    ship.beaconDist = nearestD;
    if (BOB.Docking && typeof BOB.Docking.updateProximity === 'function') {
      try { BOB.Docking.updateProximity(state); } catch (err) { /* proximity is best-effort */ }
    }
  }

  function updateFog(state, dt) {
    if (BOB.FogWall && typeof BOB.FogWall.update === 'function') {
      try { BOB.FogWall.update(state, dt); } catch (err) { /* wall is best-effort */ }
    } else {
      var wall = state.fogWall || {};
      wall.waveTime = (wall.waveTime || 0) + dt;
      var sol = (state.clock && state.clock.sol) || 1;
      var target = Math.min(wall.max || 0.56, (wall.min || 0.12) + (sol - 1) * 0.07);
      wall.wallScreenFraction = Math.min(target, (wall.wallScreenFraction || 0.12) + (wall.closingRate || 0.0022) * dt * 10);
      wall.coralPulse = 0.5 + 0.5 * Math.sin((state.time || 0) * 1.8);
    }
    if (BOB.FogFront && typeof BOB.FogFront.update === 'function') {
      try { BOB.FogFront.update(state, dt); } catch (err) { /* front is best-effort */ }
    } else if (state.fogFront) {
      state.fogFront.sol = (state.clock && state.clock.sol) || 1;
    }
    if (BOB.FogBanks && typeof BOB.FogBanks.update === 'function') {
      try { BOB.FogBanks.update(state, dt); } catch (err) { /* banks are best-effort */ }
    }
  }

  function updateStrand(state, dt) {
    var chain = state.chain || {};
    var oil = state.oil || {};
    var ship = state.ship || {};
    var cb = state.chainBreak || {};
    if (cb.active) {
      cb.elapsed = (cb.elapsed || 0) + dt;
      if (cb.elapsed > 2.5) {
        cb.active = false;
        cb.elapsed = 0;
      }
      return;
    }
    if (ship.docked) {
      state._strandGrace = 0;
      return;
    }
    if ((oil.current || 0) <= 0 && (chain.level || 0) > 0) {
      var grace = 2.2;
      if (BOB.FogHazards && typeof BOB.FogHazards.graceSeconds === 'function') {
        try { grace = BOB.FogHazards.graceSeconds(state); } catch (err) { /* grace is best-effort */ }
      }
      state._strandGrace = (state._strandGrace || 0) + dt;
      if (state._strandGrace >= grace) {
        triggerStrand(state);
      }
    } else {
      state._strandGrace = 0;
    }
  }

  function triggerStrand(state) {
    var chain = state.chain || {};
    var lost = chain.totalHoldValue || 0;
    var level = chain.level || 0;
    // Capture the break's own numbers BEFORE the emergency refill:
    // the refill sets oil to 25, so reading oil.current after it (or
    // in a later event handler) reports 25 at a break that happened on
    // an empty tank, and the dry timer resets to 0 on the next step.
    // The tank was dry for the grace period — that is the honest dry
    // time, and it is what the diagnostic prints.
    var oilAtBreak = (state.oil && state.oil.current) || 0;
    var drySeconds = (state.oilTelemetry && state.oilTelemetry.dryTimer) || state._strandGrace || 0;
    var strandFog = currentFogTier(state);
    if (BOB.ChainBreak && typeof BOB.ChainBreak.startBreak === 'function') {
      try { BOB.ChainBreak.startBreak(state, level, lost); } catch (err) { /* break is best-effort */ }
    } else {
      state.chainBreak = {
        active: true,
        elapsed: 0,
        brokenLevel: level,
        lostChartsValue: lost,
        shards: [],
        sparks: []
      };
    }
    state.lastStrandReport = {
      chainLevel: level,
      lostValue: lost,
      oilAt: oilAtBreak,
      drySec: Math.round(drySeconds * 10) / 10,
      fogTier: strandFog,
      systemId: state.currentSystemId,
      systemName: systemNameFor(state, state.currentSystemId),
      sol: (state.clock && state.clock.sol) || 1,
      jumps: (state.telemetry && state.telemetry.jumps) || 0,
      holdCount: (chain.hold && chain.hold.length) || 0
    };
    if (state.stats) {
      state.stats.strandsCount = (state.stats.strandsCount || 0) + 1;
      state.stats.chartsLostToStrand = (state.stats.chartsLostToStrand || 0) + lost;
      state.stats.worstStrand = Math.max(state.stats.worstStrand || 0, lost);
    }
    if (BOB.ChainState && typeof BOB.ChainState.resetChain === 'function') {
      try { BOB.ChainState.resetChain(state.chain); } catch (err) { state.chain.level = 0; state.chain.hold = []; state.chain.totalHoldValue = 0; }
    } else {
      state.chain.level = 0;
      state.chain.hold = [];
      state.chain.totalHoldValue = 0;
    }
    if (state.oil) state.oil.current = Math.min(state.oil.max || 100, 25);
    if (BOB.Events) {
      try { BOB.Events.emit('strand', { lostValue: lost, chainLevel: level, oilAt: oilAtBreak, drySec: Math.round(drySeconds * 10) / 10, fogTier: strandFog, systemId: state.currentSystemId, systemName: state.lastStrandReport.systemName, sol: state.lastStrandReport.sol, jumps: state.lastStrandReport.jumps, holdCount: state.lastStrandReport.holdCount }); } catch (err) { /* event is best-effort */ }
    }
    if (BOB.StrandSting) {
      try { BOB.StrandSting.play(state); } catch (err) { /* sound is best-effort */ }
    }
    if (BOB.Camera && state.camera) {
      try { BOB.Camera.triggerShake(state.camera, 10, 0.5); } catch (err) { /* shake is best-effort */ }
    }
    state._strandGrace = 0;
  }

  function currentFogTier(state) {
    if (!state.systems || !state.currentSystemId) return 1;
    for (var i = 0; i < state.systems.length; i++) {
      if (state.systems[i].id === state.currentSystemId) return state.systems[i].currentFogTier || 1;
    }
    return 1;
  }

  function systemNameFor(state, systemId) {
    if (!state.systems || !systemId) return null;
    for (var i = 0; i < state.systems.length; i++) {
      if (state.systems[i].id === systemId) return state.systems[i].name || null;
    }
    return null;
  }

  function updatePickups(state) {
    if (state.mode !== 'play' || (state.ship && state.ship.docked)) return;
    var ship = state.ship || {};
    var sites = state.activeSystemSites || [];
    for (var i = 0; i < sites.length; i++) {
      var site = sites[i];
      if (site.harvested || !site.revealed) continue;
      var dx = (ship.x || 0) - (site.x || 0);
      var dy = (ship.y || 0) - (site.y || 0);
      if (dx * dx + dy * dy <= 62 * 62) {
        if (BOB.FindCollector && typeof BOB.FindCollector.harvestSite === 'function') {
          try { BOB.FindCollector.harvestSite(state, site); } catch (err) { /* harvest is best-effort */ }
        }
        break;
      }
    }
  }

  function checkWin(state) {
    var totals = (state.runLedger && state.runLedger.totals) || null;
    var banked = totals ? totals.bankedTotal : (state.banked || 0);
    if (banked >= 1000 && state.mode === 'play' && state.stats && !state.stats.victory) {
      state.stats.victory = true;
      state.stats.endReason = 'victory';
      if (BOB.LongDark && typeof BOB.LongDark.triggerVictory === 'function') {
        try { BOB.LongDark.triggerVictory(state); } catch (err) { finishDebrief(state); }
      } else {
        finishDebrief(state);
      }
    }
  }

  function finishDebrief(state) {
    if (BOB.DebriefBuilder) {
      try { state.debrief = BOB.DebriefBuilder.build(state, state.stats && state.stats.endReason === 'longDark'); } catch (err) { state.debrief = null; }
    }
    BOB.GameState.setMode(state, 'debrief');
  }

  function step(state, dt) {
    if (!state) return;
    var stepDt = typeof dt === 'number' && dt > 0 ? Math.min(dt, 0.05) : 0.016;
    state.time = (state.time || 0) + stepDt;
    handleKeys(state, stepDt);
    if (!state.paused && state.mode !== 'debrief') {
      stepShip(state, stepDt);
      if (BOB.FogDrift) {
        try { BOB.FogDrift.applyDrift(state, stepDt); } catch (err) { /* fog drift is best-effort */ }
      }
      updateProximity(state);
      if (BOB.SolClock) {
        try { BOB.SolClock.advanceClock(state, stepDt); } catch (err) { /* clock is best-effort */ }
      }
      updateFog(state, stepDt);
      if (BOB.ScanPing && typeof BOB.ScanPing.update === 'function') {
        try { BOB.ScanPing.update(state, stepDt); } catch (err) { /* scan is best-effort */ }
      }
      if (BOB.ChainTrail) {
        try { BOB.ChainTrail.update(state, stepDt); } catch (err) { /* trail is best-effort */ }
      }
      if (BOB.OilParticles) {
        try { BOB.OilParticles.update(state, stepDt); } catch (err) { /* particles are best-effort */ }
      }
      if (BOB.OilTelemetry) {
        try { BOB.OilTelemetry.update(state, stepDt); } catch (err) { /* telemetry is best-effort */ }
      }
      if (BOB.BeaconLights) {
        try { BOB.BeaconLights.update(state, stepDt); } catch (err) { /* lights are best-effort */ }
      }
      if (BOB.FindPopups && typeof BOB.FindPopups.update === 'function') {
        try { BOB.FindPopups.update(state, stepDt); } catch (err) { /* popups are best-effort */ }
      }
      if (BOB.FeatToast && typeof BOB.FeatToast.update === 'function') {
        try { BOB.FeatToast.update(state, stepDt); } catch (err) { /* toast is best-effort */ }
      }
      if (BOB.DebrisDust && typeof BOB.DebrisDust.update === 'function') {
        try { BOB.DebrisDust.update(state, stepDt); } catch (err) { /* debris is best-effort */ }
      }
      if (BOB.AmbientComets && typeof BOB.AmbientComets.update === 'function') {
        try { BOB.AmbientComets.update(state, stepDt); } catch (err) { /* comets are best-effort */ }
      }
      updateStrand(state, stepDt);
      updatePickups(state);
      featTimer += stepDt;
      if (featTimer >= 0.5) {
        featTimer = 0;
        if (BOB.FeatTracker) {
          try { BOB.FeatTracker.evaluateAll(state); } catch (err) { /* feats are best-effort */ }
        }
        if (BOB.TelemetryRecorder && typeof BOB.TelemetryRecorder.snapshot === 'function') {
          try { BOB.TelemetryRecorder.snapshot(state); } catch (err) { /* snapshot is best-effort */ }
        }
      }
      checkWin(state);
    }
    if (BOB.Camera && state.camera) {
      try { BOB.Camera.updateCamera(state.camera, state, stepDt); } catch (err) { /* camera is best-effort */ }
    }
    if (BOB.SceneComposer) {
      try { BOB.SceneComposer.render(state); } catch (err) { /* render is best-effort */ }
    }
    dispatchClick(state);
    if (BOB.Input) {
      try { BOB.Input.endFrame(); } catch (err) { /* input is best-effort */ }
    }
  }

  function dispatchClick(state) {
    if (!BOB.Input) return;
    var click = null;
    try { click = BOB.Input.consumeClick(); } catch (err) { return; }
    if (!click || !click.regionId) return;
    var id = click.regionId;
    if (id === 'bank' || id === 'bank-now') tryBank(state);
    else if (id === 'buy-oil') tryBuyOil(state);
    else if (id === 'push-on') {
      // PUSH ON: leave the chart and fly. The hold stays at risk — that
      // is the whole point of the button.
      if (BOB.GameState && typeof BOB.GameState.setMode === 'function') {
        try { BOB.GameState.setMode(state, 'play'); } catch (err) { state.mode = 'play'; }
      } else state.mode = 'play';
    }
    else if (id === 'undock') tryDockToggle(state);
    else if (id === 'close-modal') state.decisionOpen = false;
    else if (id.indexOf('buy-refit-') === 0) {
      var refitId = id.slice('buy-refit-'.length);
      if (BOB.RefitShop) {
        try { BOB.RefitShop.buyRefit(state, refitId); } catch (err) { /* refit buy is best-effort */ }
      }
    } else if (id.indexOf('route-') === 0) {
      var idx = parseInt(id.slice('route-'.length), 10);
      if (!isNaN(idx)) state.selectedRouteIndex = idx;
    } else if (id.indexOf('jump-') === 0) {
      tryJump(state);
    }
  }

  function stepManual(a, b) {
    if (typeof a === 'number') {
      step(currentState, a);
      return;
    }
    if (a && typeof a === 'object') {
      if (typeof b === 'number') {
        var prev = currentState;
        currentState = a;
        step(a, b);
        currentState = prev;
        return;
      }
      step(a, 0.016);
      return;
    }
    step(currentState, 0.016);
  }

  function tick(ts) {
    if (!running) return;
    var dt = lastTs ? (ts - lastTs) / 1000 : 0.016;
    lastTs = ts;
    step(currentState, dt);
    rafId = requestAnimationFrame(tick);
  }

  function start(state) {
    if (state) currentState = state;
    if (!currentState) return;
    currentState.time = 0;
    if (currentState.clock) {
      currentState.clock.elapsedSec = 0;
      currentState.clock.longDarkTriggered = false;
      if (BOB.SolClock) {
        try { BOB.SolClock.syncDerived(currentState.clock); } catch (err) { /* clock is best-effort */ }
      }
    }
    if (BOB.CanvasManager && !BOB.CanvasManager.getContext()) {
      try { BOB.CanvasManager.init('game-canvas'); } catch (err) { /* canvas is best-effort */ }
    }
    if (BOB.Input) {
      try { BOB.Input.bind(BOB.CanvasManager ? BOB.CanvasManager.getCanvas() : null); } catch (err) { /* input is best-effort */ }
    }
    running = true;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function restartRun(seed) {
    var nextSeed = typeof seed === 'number' ? seed : (currentState ? currentState.seed : 20261205);
    var fresh = BOB.GameState.createGameState(nextSeed);
    if (BOB.LedgerWiring) {
      try { BOB.LedgerWiring.install(fresh); } catch (err) { /* wiring is best-effort */ }
    }
    currentState = fresh;
    start(fresh);
    return fresh;
  }

  BOB.register('Loop', {
    start: start,
    stop: stop,
    restartRun: restartRun,
    getState: getState,
    stepManual: stepManual,
    step: step
  });
})(window.BOB);
