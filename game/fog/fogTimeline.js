// fogTimeline.js — the fog's schedule: one tier every two sols.
// The fog does not rise everywhere at once: it advances one tier every
// two sols, from the rim inward, so Merrow (base tier 2) reaches tier 3
// on sol 3 — exactly when the forecast says it will. The schedule is
// the forecast's source of truth, and the postmortem's: a strand in a
// system the schedule had flagged was warned, not bad luck. Storms add
// their own tier on top for one sol, then give it back.
(function registerFogTimeline(BOB) {
  function tierForSol(system, sol) {
    var base = (system && system.baseFogTier) || 1;
    var boost = Math.floor(((sol || 1) - 1) / 2);
    return Math.max(1, Math.min(5, base + boost));
  }

  function scheduleFor(state) {
    var rows = [];
    var systems = state.systems || [];
    for (var s = 1; s <= 6; s++) {
      var atTier3 = [];
      var atTier5 = [];
      for (var i = 0; i < systems.length; i++) {
        var t = tierForSol(systems[i], s);
        if (t === 3) atTier3.push(systems[i].name);
        if (t >= 5) atTier5.push(systems[i].name);
      }
      rows.push({ sol: s, tier3: atTier3, tier5: atTier5 });
    }
    return rows;
  }

  function applySol(state, sol) {
    var systems = state.systems || [];
    for (var i = 0; i < systems.length; i++) {
      var sys = systems[i];
      sys.currentFogTier = tierForSol(sys, sol);
      sys.fogMult = BOB.FogTiers ? BOB.FogTiers.multFor(sys.currentFogTier) : 1;
    }
    if (state.fogFront) state.fogFront.sol = sol;
    return systems;
  }

  BOB.register('FogTimeline', {
    tierForSol: tierForSol,
    scheduleFor: scheduleFor,
    applySol: applySol
  });
})(window.BOB);
