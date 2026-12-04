(function (BOB) {
  'use strict';

  var activeState = null;
  var rafId = null;
  var lastTs = 0;
  var running = false;

  function wireEventHandlers() {
    BOB.Events.clearAll();

    BOB.Events.on('solAdvance', function (ev) {
      var st = ev.state;
      BOB.FogFront.advanceFrontForSol(st, ev.sol);
      BOB.BeaconDoom.evaluateBeaconDoom(st, ev.sol);
      BOB.SolArc.recordSolMilestone(st, ev.sol);
      BOB.StormEvents.onSolAdvance(st, ev.sol);
      st.candidateRoutes = BOB.RoutePlanner.computeRoutes(st);
    });

    BOB.Events.on('longDark', function (ev) {
      BOB.LongDark.triggerLongDark(ev.state);
    });

    BOB.Events.on('find', function (ev) {
      BOB.ChainMilestones.onFind(ev.state, ev.findRecord);
      BOB.FeatTracker.evaluateAll(ev.state, 'find', ev.findRecord);
      BOB.PingSound.playFind(ev.state.chain.level);
    });

    BOB.Events.on('bank', function (ev) {
      BOB.SolArc.recordBank(ev.state, ev.amount);
      BOB.FeatTracker.evaluateAll(ev.state, 'bank', ev);
      BOB.BankChime.playBank();
    });

    BOB.Events.on('burnJump', function (ev) {
      BOB.FeatTracker.evaluateAll(ev.state, 'burnJump', ev);
      BOB.BankChime.playJump();
    });

    BOB.Events.on('refitBuy', function (ev) {
      BOB.FeatTracker.evaluateAll(ev.state, 'refitBuy', ev);
      BOB.BankChime.playRefit();
    });

    BOB.Events.on('strand', function (ev) {
      BOB.FeatTracker.evaluateAll(ev.state, 'strand', ev);
      BOB.StrandSting.playStrand();
    });

    BOB.Events.on('scanPing', function (ev) {
      BOB.FeatTracker.evaluateAll(ev.state, 'scanPing', ev);
      BOB.PingSound.playScan();
    });
  }

  function handleGlobalHotkeys(state) {
    var input = BOB.Input;

    if (input.wasPressed('KeyR')) {
      restartRun();
      return true;
    }

    if (state.mode === 'debrief') {
      if (input.wasPressed('Enter') || input.wasPressed('Space')) {
        restartRun();
      }
      return true;
    }

    if (state.mode === 'stranded') {
      if (input.wasPressed('KeyF') || input.wasPressed('Enter') || input.wasPressed('Space')) {
        BOB.DriftMonitor.recoverFromStrand(state);
      }
      return true;
    }

    if (input.wasPressed('KeyP') || input.wasPressed('Escape')) {
      if (state.mode === 'paused') {
        BOB.GameState.setMode(state, state.prevMode === 'paused' ? 'play' : state.prevMode);
      } else if (state.mode === 'map' || state.mode === 'docked') {
        if (state.mode === 'docked') {
          BOB.Docking.undock(state);
        } else {
          BOB.GameState.setMode(state, 'play');
        }
      } else {
        BOB.GameState.setMode(state, 'paused');
      }
      return true;
    }

    if (state.mode === 'paused') return true;

    if (input.wasPressed('KeyM')) {
      if (state.mode === 'map') {
        BOB.GameState.setMode(state, state.ship.docked ? 'docked' : 'play');
      } else {
        BOB.GameState.setMode(state, 'map');
      }
      return true;
    }

    if (input.wasPressed('KeyF')) {
      if (state.mode === 'docked' || state.ship.docked) {
        BOB.Docking.undock(state);
      } else if (state.mode === 'play') {
        BOB.Docking.tryDock(state);
      }
      return true;
    }

    if (state.mode === 'docked' || state.mode === 'map') {
      if (input.wasPressed('Digit1')) BOB.RefitShop.buyHotkeyTier(state, 0);
      if (input.wasPressed('Digit2')) BOB.RefitShop.buyHotkeyTier(state, 1);
      if (input.wasPressed('Digit3')) BOB.RefitShop.buyHotkeyTier(state, 2);
      if (input.wasPressed('KeyB')) BOB.Banking.bankHold(state);
      if (input.wasPressed('KeyO')) BOB.OilShop.buyOil(state);
    }

    return false;
  }

  function stepSimulation(state, dt) {
    state.time += dt;
    state.onboarding.arrowPulse += dt * 4.2;

    if (BOB.Input.consumeClick()) {
      // handled by interactive UI button
    }

    if (handleGlobalHotkeys(state)) {
      return;
    }

    if (state.mode === 'paused' || state.mode === 'debrief') {
      BOB.FeatToast.update(state.featToast, dt);
      return;
    }

    if (state.mode === 'stranded') {
      BOB.ChainBreak.update(state.chainBreak, dt);
      BOB.FogWall.update(state.fogWall, state, dt * 0.45);
      BOB.FogBanks.update(state.fogBanks, dt * 0.5);
      BOB.OilParticles.update(state.oilParticles, dt);
      BOB.Camera.updateCamera(state.camera, state.ship, dt);
      return;
    }

    // Clock advances in live play and slightly slower in map/docked so urgency stays real
    var clockRate = state.mode === 'play' ? 1.0 : 0.25;
    if (BOB.SolClock.advanceClock(state.clock, dt * clockRate, state)) {
      return;
    }

    // Ambient systems always animate smoothly
    BOB.FogBanks.update(state.fogBanks, dt);
    BOB.DebrisDust.update(state.debris, state.ship, dt);
    BOB.AmbientComets.update(state.comets, dt);
    BOB.FindPopups.update(state.findPopups, dt);
    BOB.OilParticles.update(state.oilParticles, dt);
    BOB.BurnEffects.update(state.burnEffects, dt);
    BOB.FeatToast.update(state.featToast, dt);
    BOB.BeaconLights.update(state, dt);

    if (state.mode === 'play') {
      if (BOB.Input.wasPressed('Space')) {
        BOB.ScanPing.triggerScan(state);
      }

      if (BOB.Input.pointer.clicked && BOB.Input.pointer.y >= 155 && BOB.Input.pointer.y <= 596) {
        var worldPt = BOB.Camera.screenToWorld(state.camera, BOB.Input.pointer.x, BOB.Input.pointer.y);
        BOB.CoursePlotter.setWaypoint(state.course, worldPt.x, worldPt.y);
      }

      BOB.ThrustPhysics.updateShip(state, dt);
      BOB.FogDrift.applyDrift(state, dt);
      BOB.FogWall.update(state.fogWall, state, dt);
      BOB.ScanPing.updateScan(state, dt);
      BOB.FindCollector.checkPickups(state, dt);
      BOB.Docking.updateProximity(state);
      BOB.ChainTrail.updateTrail(state.chainTrail, state.ship, state.chain.level, dt);
      BOB.DriftMonitor.update(state, dt);
      BOB.Camera.updateCamera(state.camera, state.ship, dt);
    }
  }

  function frame(ts) {
    if (!running) return;
    if (!lastTs) lastTs = ts;
    var rawDt = (ts - lastTs) / 1000;
    lastTs = ts;
    var dt = Math.min(0.05, Math.max(0.001, rawDt));

    stepSimulation(activeState, dt);
    BOB.SceneComposer.render(activeState);
    BOB.Input.endFrame();

    rafId = window.requestAnimationFrame(frame);
  }

  function restartRun(seed) {
    wireEventHandlers();
    activeState = BOB.GameState.createGameState(seed || Date.now());
    BOB.SceneComposer.invalidateCaches();
    return activeState;
  }

  function start(canvasId) {
    var canvas = BOB.CanvasManager.init(canvasId || 'game-canvas');
    BOB.Input.bind(canvas);
    BOB.WorldTextureCache.warmAll();
    BOB.FogShaderCanvas.init();
    BOB.NebulaBackdrop.init();
    BOB.PlanetLimbRender.init();
    restartRun(20261205);
    running = true;
    lastTs = 0;
    rafId = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function getState() {
    return activeState;
  }

  function stepManual(dtSec, frames) {
    var count = frames || 1;
    for (var i = 0; i < count; i++) {
      stepSimulation(activeState, dtSec || 0.016);
      BOB.Input.endFrame();
    }
    BOB.SceneComposer.render(activeState);
  }

  BOB.register('Loop', {
    start: start,
    stop: stop,
    restartRun: restartRun,
    getState: getState,
    stepManual: stepManual
  });
})(window.BOB);
