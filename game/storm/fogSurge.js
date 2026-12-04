// fogSurge.js — the fog surge: the wall lurching forward, all at once.
// Most sols the fog advances one civilised step. A surge is different:
// the front jumps — tiers rise across the rim, the wall fraction leaps,
// and every beacon's doom feels one sol closer. A surge is always
// forecast (the forecast panel prints it a sol ahead), and it is always
// recorded in the ledger, so a strand during a surge can be explained
// afterwards: the fog did not creep. It surged.
(function registerFogSurge(BOB) {
  function applySurge(state, magnitude) {
    var mag = typeof magnitude === 'number' ? magnitude : 1;
    var raised = 0;
    if (state.systems) {
      for (var i = 0; i < state.systems.length; i++) {
        var sys = state.systems[i];
        if (sys.currentFogTier < 5) {
          sys.currentFogTier = Math.min(5, sys.currentFogTier + mag);
          sys.fogMult = [1, 1.25, 1.5, 1.75, 2][sys.currentFogTier - 1];
          raised++;
        }
      }
    }
    if (state.fogWall) {
      state.fogWall.wallScreenFraction = Math.max(0.05, Math.min(0.85, (state.fogWall.wallScreenFraction || 0.12) + 0.06 * mag));
      state.fogWall.tier = Math.min(5, (state.fogWall.tier || 1) + mag);
    }
    if (state.fogFront) {
      state.fogFront.tierBoost = (state.fogFront.tierBoost || 0) + mag;
    }
    if (BOB.RunLedger && state.runLedger) {
      BOB.RunLedger.record(state, {
        kind: 'surge',
        source: 'fog',
        amount: 0,
        sol: (state.clock && state.clock.sol) || 1,
        label: 'FOG SURGE — +' + mag + ' TIER ON ' + raised + ' SYSTEMS, WALL NOW ' + Math.round((state.fogWall ? state.fogWall.wallScreenFraction : 0) * 100) + '%'
      });
    }
    return { raised: raised, magnitude: mag, wallFrac: state.fogWall ? state.fogWall.wallScreenFraction : 0 };
  }

  function surgeWarning(state) {
    var sol = (state.clock && state.clock.sol) || 1;
    var next = BOB.SolStorms ? BOB.SolStorms.stormForSol(Math.min(6, sol + 1)) : null;
    if (next && next.fogTierDelta > 0) {
      return 'FOG SURGE COMING SOL ' + next.sol + ' — ' + next.name.toUpperCase() + ': ' + next.effectText;
    }
    var wall = (state.fogWall && state.fogWall.wallScreenFraction) || 0;
    if (wall > 0.4) return 'FOG WALL PAST 40% — THE NEXT SURGE CLOSES THE RIM. BANK SOON.';
    return 'NO SURGE FORECAST — THE FOG ADVANCES ONE STEP PER SOL.';
  }

  function surgeCount(state) {
    var n = 0;
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].kind === 'surge' || (entries[i].kind === 'storm' && entries[i].label && entries[i].label.indexOf('SURGE') >= 0)) n++;
    }
    return n;
  }

  BOB.register('FogSurge', {
    applySurge: applySurge,
    surgeWarning: surgeWarning,
    surgeCount: surgeCount
  });
})(window.BOB);
