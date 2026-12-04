// solClock.js — the clock: six sols, one Long Dark, no extensions.
// A sol is 120 seconds. Six sols is 720 seconds. At the end of the sixth
// the Long Dark comes, the run ends, and the banked charts are counted.
// The clock advances only while the run is playing — paused means paused,
// and a strand does not stop the clock, because the fog does not care
// that you are stranded. Every sol boundary emits 'solAdvance', which is
// when the rivals run their loop, the storms change, and the forecast
// rewrites itself.
(function registerSolClock(BOB) {
  function createClock() {
    return {
      elapsedSec: 0,
      totalSec: 720,
      sol: 1,
      solProgress: 0,
      remainingSec: 720,
      longDarkTriggered: false
    };
  }

  function syncDerived(clock) {
    if (!clock) return clock;
    var total = clock.totalSec || 720;
    var elapsed = Math.max(0, clock.elapsedSec || 0);
    clock.sol = Math.min(6, Math.floor(elapsed / 120) + 1);
    clock.solProgress = Math.min(1, (elapsed % 120) / 120);
    clock.remainingSec = Math.max(0, total - elapsed);
    return clock;
  }

  function advanceClock(state, dt) {
    var clock = state.clock;
    if (!clock || state.paused) return clock;
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    var prevSol = clock.sol || 1;
    clock.elapsedSec = (clock.elapsedSec || 0) + step;
    syncDerived(clock);
    if (clock.sol !== prevSol) {
      clock.sol = Math.min(6, clock.sol);
      if (BOB.Events && typeof BOB.Events.emit === 'function') {
        try { BOB.Events.emit('solAdvance', { sol: clock.sol, prevSol: prevSol }); } catch (err) { /* event is best-effort */ }
      }
      if (BOB.RivalEngine && state.rivals) {
        try { BOB.RivalEngine.advanceSol(state, clock.sol); } catch (err) { /* rival advance is best-effort */ }
      }
      if (BOB.SolStorms) {
        try { BOB.SolStorms.applyForSol(state, clock.sol); } catch (err) { /* storm apply is best-effort */ }
        if (BOB.StormEvents && BOB.SolStorms.stormForSol) {
          try {
            var storm = BOB.SolStorms.stormForSol(clock.sol);
            if (storm) {
              BOB.StormEvents.record(state, {
                sol: clock.sol,
                name: storm.name,
                effect: storm.effect || storm.desc || '',
                wallDelta: storm.wallDelta || 0,
                tierDelta: storm.tierDelta || 0,
                rivalDelta: storm.rivalDelta || 0
              });
            }
          } catch (err) { /* storm log is best-effort */ }
        }
      }
      if (BOB.FogTimeline) {
        try { BOB.FogTimeline.applySol(state, clock.sol); } catch (err) { /* fog timeline is best-effort */ }
      }
      if (BOB.BeaconDoom) {
        try { BOB.BeaconDoom.updateDoom(state, clock.sol); } catch (err) { /* beacon doom is best-effort */ }
      }
      if (BOB.SolArc && state.solArc) {
        try { BOB.SolArc.recordSolMilestone(state, clock.sol); } catch (err) { /* arc is best-effort */ }
      }
    }
    if (clock.elapsedSec >= (clock.totalSec || 720) && !clock.longDarkTriggered) {
      clock.longDarkTriggered = true;
      if (BOB.LongDark && typeof BOB.LongDark.triggerLongDark === 'function') {
        try { BOB.LongDark.triggerLongDark(state); } catch (err) { /* long dark is best-effort */ }
      }
      if (BOB.Events && typeof BOB.Events.emit === 'function') {
        try { BOB.Events.emit('longDark', { sol: 6 }); } catch (err) { /* event is best-effort */ }
      }
    }
    return clock;
  }

  function advanceSolFraction(state, dt) {
    return advanceClock(state, dt);
  }

  function formatCountdown(clock) {
    var remaining = Math.max(0, Math.round((clock && clock.remainingSec) || 0));
    var mins = Math.floor(remaining / 60);
    var secs = remaining % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  BOB.register('SolClock', {
    createClock: createClock,
    syncDerived: syncDerived,
    advanceClock: advanceClock,
    advanceSolFraction: advanceSolFraction,
    formatCountdown: formatCountdown
  });
})(window.BOB);
