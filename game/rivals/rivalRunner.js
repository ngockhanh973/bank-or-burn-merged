// rivalRunner.js — one rival, one sol: what the rival does.
// A rival's sol is a loop: fly the route, collect the finds, maybe
// strand, maybe bank. The runner is the per-rival step — the engine
// calls it once per rival per sol, and the bank module does the
// banking. The runner does not decide the rival's personality; the
// personality is the numbers in the engine (threshold, max chain,
// strand chance). The runner just runs them, with the seeded RNG, so
// the same seed always runs the same rivals.
(function registerRivalRunner(BOB) {
  function rivalLoopGain(rival, sol, rng) {
    var spread = rng ? rng.range(-30, 40) : 0;
    var fogBonus = rival.fogComfort >= 4 ? 25 : 0;
    var solScale = 1 + (sol - 1) * 0.06;
    var gain = Math.round((rival.loopBase + spread + fogBonus) * solScale);
    return Math.max(60, gain);
  }

  function runRivalSol(state, rival, sol, index) {
    if (!rival || !rival.alive) return null;
    var idx = typeof index === 'number' ? index : 0;
    var rng = state.rng || null;
    var stranded = rng ? rng.chance(rival.strandChance) : false;
    var gain = rivalLoopGain(rival, sol, rng);
    var lost = 0;
    if (stranded) {
      lost = Math.round(gain * 0.6);
      rival.strands++;
      rival.hold = 0;
      rival.chain = 0;
      gain = Math.max(0, gain - lost);
      state.rivals.encounters.push({
        sol: sol,
        rivalId: rival.id,
        kind: 'strand',
        text: rival.name + ' STRANDED ON SOL ' + sol + ' — LOST ' + lost + ' CHARTS IN THE FOG.'
      });
    } else {
      rival.chain = Math.min(rival.maxChain, 2 + ((sol + idx) % 5));
      rival.finds += 3 + ((sol + idx) % 3);
    }
    rival.hold += gain;
    var banked = 0;
    if (rival.hold >= rival.bankThreshold || sol === 6) {
      banked = BOB.RivalBank ? BOB.RivalBank.bankRival(state, rival, sol) : 0;
    } else {
      rival.perSol[sol - 1] = 0;
      if (BOB.RivalLedger) {
        try { BOB.RivalLedger.recordBank(state, rival, sol); } catch (err) { /* ledger is best-effort */ }
      }
    }
    if (BOB.RivalRoutes) {
      try { BOB.RivalRoutes.advanceRoute(state, rival, sol); } catch (err) { /* route is best-effort */ }
    }
    return { rival: rival, sol: sol, gain: gain, lost: lost, stranded: stranded, banked: banked };
  }

  BOB.register('RivalRunner', {
    runRivalSol: runRivalSol,
    rivalLoopGain: rivalLoopGain
  });
})(window.BOB);
