// fogFront.js — the front: how far away the fog is, in AU.
// The fog front is a distance, not a mood: 2.5 AU out at the start of
// the run, closing a little every sol, faster in a surge. The label on
// the screen — "FOG FRONT 2.1 AU — CLOSING" — is this number, rounded
// to one decimal, and it is the number the player steers by: when the
// front reaches a system, that system's tier rises, and when it reaches
// a beacon, the beacon is doomed.
(function registerFogFront(BOB) {
  function distanceAU(state) {
    var wall = state.fogWall || {};
    if (typeof wall.distanceAU === 'number') return wall.distanceAU;
    var sol = (state.clock && state.clock.sol) || 1;
    return Math.max(0.4, 2.5 - (sol - 1) * 0.35);
  }

  function update(state, dt) {
    var front = state.fogFront || {};
    var sol = (state.clock && state.clock.sol) || 1;
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    front.sol = sol;
    var target = Math.max(0.4, 2.5 - (sol - 1) * 0.35 - (front.tierBoost || 0) * 0.2);
    if (state.fogWall) {
      state.fogWall.distanceAU = target;
      state.fogWall.waveTime = (state.fogWall.waveTime || 0) + step;
    }
    front.frontRadius = Math.max(0.2, 0.98 - (sol - 1) * 0.12);
    return front;
  }

  function label(state) {
    var d = distanceAU(state);
    var sol = (state.clock && state.clock.sol) || 1;
    return 'FOG FRONT ' + d.toFixed(1) + ' AU — CLOSING · SOL ' + sol + '/6';
  }

  BOB.register('FogFront', {
    distanceAU: distanceAU,
    update: update,
    label: label
  });
})(window.BOB);
