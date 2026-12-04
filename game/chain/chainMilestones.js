// chainMilestones.js — the chain's milestones: x2, x4, x6, x8.
// A chain crossing a milestone is an event, not a number: the first
// link, the fourth (the gamble gets real), the sixth (bank now or
// regret it), the eighth (the cap — nothing pays more). This module
// watches the level and reports the milestones crossed since the last
// check, once each per run, so the story banner and the discovery log
// can mark them. The x7 crossing carries the warning the whole game is
// named after: the fog took the last runner at x7.
(function registerChainMilestones(BOB) {
  var MILESTONES = [
    { level: 2, name: 'FIRST LINK', text: 'CHAIN x2 — THE GAMBLE STARTS HERE.' },
    { level: 4, name: 'FOUR LINKS', text: 'CHAIN x4 — NOW IT HURTS TO STOP.' },
    { level: 6, name: 'SIX DEEP', text: 'CHAIN x6 — BANK SOON, OR REGRET IT.' },
    { level: 7, name: 'SEVEN SINS', text: 'CHAIN x7 — THE FOG TOOK THE LAST RUNNER AT x7.' },
    { level: 8, name: 'EIGHT IS ENOUGH', text: 'CHAIN x8 — THE CAP. NOTHING PAYS MORE.' }
  ];

  function checkMilestones(state) {
    if (!state._milestonesHit) state._milestonesHit = {};
    var level = (state.chain && state.chain.level) || 0;
    var hit = [];
    for (var i = 0; i < MILESTONES.length; i++) {
      var m = MILESTONES[i];
      if (level >= m.level && !state._milestonesHit[m.level]) {
        state._milestonesHit[m.level] = true;
        hit.push(m);
        if (state.discoveryLog && state.discoveryLog.entries) {
          state.discoveryLog.entries.push({ name: m.name, value: 0, chainLevel: m.level, kind: 'milestone' });
        }
      }
    }
    return hit;
  }

  function milestoneFor(level) {
    for (var i = 0; i < MILESTONES.length; i++) {
      if (MILESTONES[i].level === level) return MILESTONES[i];
    }
    return null;
  }

  BOB.register('ChainMilestones', {
    checkMilestones: checkMilestones,
    milestoneFor: milestoneFor,
    MILESTONES: MILESTONES
  });
})(window.BOB);
