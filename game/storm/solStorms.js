// solStorms.js — one storm per sol, printed on the forecast before it hits.
// A storm is a sol-wide condition with a real effect, applied by mutating
// state the rest of the game already reads: fog tiers on the systems
// (find values scale with tier), the fog wall fraction (the visible
// threat), and rival loop gains. Nothing here is flavour text without a
// number behind it — the forecast prints the storm, and the storm changes
// the run. Effects are restored when the sol ends.
(function registerSolStorms(BOB) {
  var STORMS = [
    { sol: 1, name: 'First Light', effectText: 'Calm. The shoal lets you learn it.', fogTierDelta: 0, wallDelta: 0, rivalGainDelta: 0 },
    { sol: 2, name: 'Ember Rain', effectText: 'The fog pushes in early — wall +6%, rivals gain +10.', fogTierDelta: 0, wallDelta: 0.06, rivalGainDelta: 10 },
    { sol: 3, name: 'Fog Surge', effectText: 'Fog +1 tier everywhere this sol — finds pay more, strands bite harder.', fogTierDelta: 1, wallDelta: 0.08, rivalGainDelta: 0 },
    { sol: 4, name: 'Lantern Flare', effectText: 'Your system pays one tier higher — fly where the flare is.', fogTierDelta: 0, wallDelta: 0, rivalGainDelta: -10, localTierDelta: 1 },
    { sol: 5, name: 'Dead Calm', effectText: 'The fog pauses — wall -5%. The quiet before the dark.', fogTierDelta: 0, wallDelta: -0.05, rivalGainDelta: -15 },
    { sol: 6, name: 'The Long Dark', effectText: 'The end. Fog +1 everywhere, wall +12%. Bank everything.', fogTierDelta: 1, wallDelta: 0.12, rivalGainDelta: 0 }
  ];

  function stormForSol(sol) {
    for (var i = 0; i < STORMS.length; i++) {
      if (STORMS[i].sol === sol) return STORMS[i];
    }
    return STORMS[0];
  }

  function listStorms() {
    return STORMS.slice();
  }

  function applyForSol(state, sol) {
    var storm = stormForSol(sol);
    restoreSol(state);
    state.solStorms = STORMS.slice();
    state.stormEffect = {
      sol: sol,
      name: storm.name,
      fogTierDelta: storm.fogTierDelta,
      wallDelta: storm.wallDelta,
      rivalGainDelta: storm.rivalGainDelta,
      localTierDelta: storm.localTierDelta || 0
    };
    state._stormSavedTiers = {};
    if (storm.fogTierDelta !== 0 && state.systems) {
      for (var i = 0; i < state.systems.length; i++) {
        var sys = state.systems[i];
        state._stormSavedTiers[sys.id] = sys.currentFogTier;
        sys.currentFogTier = Math.max(1, Math.min(5, sys.currentFogTier + storm.fogTierDelta));
        sys.fogMult = [1, 1.25, 1.5, 1.75, 2][sys.currentFogTier - 1];
      }
    }
    if (storm.localTierDelta && state.currentSystemId && state.systems) {
      for (var j = 0; j < state.systems.length; j++) {
        if (state.systems[j].id === state.currentSystemId) {
          state._stormSavedTiers[state.systems[j].id] = state.systems[j].currentFogTier;
          state.systems[j].currentFogTier = Math.max(1, Math.min(5, state.systems[j].currentFogTier + storm.localTierDelta));
          state.systems[j].fogMult = [1, 1.25, 1.5, 1.75, 2][state.systems[j].currentFogTier - 1];
        }
      }
    }
    if (state.fogWall && storm.wallDelta) {
      state.fogWall.wallScreenFraction = Math.max(0.05, Math.min(0.85, (state.fogWall.wallScreenFraction || 0.12) + storm.wallDelta));
    }
    if (BOB.RunLedger && state.runLedger) {
      BOB.RunLedger.record(state, {
        kind: 'storm',
        source: 'weather',
        amount: 0,
        sol: sol,
        label: 'SOL ' + sol + ' STORM: ' + storm.name.toUpperCase() + ' — ' + storm.effectText
      });
    }
    return storm;
  }

  function restoreSol(state) {
    if (!state._stormSavedTiers) return;
    if (state.systems) {
      for (var i = 0; i < state.systems.length; i++) {
        var sys = state.systems[i];
        if (typeof state._stormSavedTiers[sys.id] === 'number') {
          sys.currentFogTier = state._stormSavedTiers[sys.id];
          sys.fogMult = [1, 1.25, 1.5, 1.75, 2][sys.currentFogTier - 1];
        }
      }
    }
    state._stormSavedTiers = null;
  }

  function wire(state) {
    if (BOB.Events && typeof BOB.Events.on === 'function') {
      try {
        BOB.Events.on('solAdvance', function (payload) {
          var p = payload || {};
          var sol = p.sol || ((state.clock && state.clock.sol) || 1);
          applyForSol(state, sol);
        });
      } catch (err) { /* storm wiring is best-effort */ }
    }
    return state.solStorms || STORMS.slice();
  }

  BOB.register('SolStorms', {
    stormForSol: stormForSol,
    listStorms: listStorms,
    applyForSol: applyForSol,
    restoreSol: restoreSol,
    wire: wire
  });
})(window.BOB);
