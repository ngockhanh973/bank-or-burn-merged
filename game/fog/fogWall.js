// fogWall.js — the wall: the fraction of the screen the fog has taken.
// The wall starts at 12% of the screen and closes toward 56% — 7
// points per sol, plus a slow creep, plus surges. The fraction is the
// threat made visible: at 40% the wall is past the ship's shoulder, and
// the game says so. The wall is geometry with a coral edge, never a
// wash — the drawing lives in the fog shader; this module owns the
// number.
(function registerFogWall(BOB) {
  function fraction(state) {
    return (state.fogWall && state.fogWall.wallScreenFraction) || 0.12;
  }

  function update(state, dt) {
    var wall = state.fogWall || {};
    var sol = (state.clock && state.clock.sol) || 1;
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    var target = Math.min(wall.max || 0.56, (wall.min || 0.12) + (sol - 1) * 0.07);
    wall.wallScreenFraction = Math.min(target, (wall.wallScreenFraction || 0.12) + (wall.closingRate || 0.0022) * step * 10);
    wall.waveTime = (wall.waveTime || 0) + step;
    wall.coralPulse = 0.5 + 0.5 * Math.sin((state.time || 0) * 1.8);
    wall.tier = Math.min(5, 1 + Math.floor((sol - 1) / 2));
    state.fogWall = wall;
    return wall;
  }

  function isPastThreshold(state, threshold) {
    return fraction(state) >= (threshold || 0.4);
  }

  BOB.register('FogWall', {
    fraction: fraction,
    update: update,
    isPastThreshold: isPastThreshold
  });
})(window.BOB);
