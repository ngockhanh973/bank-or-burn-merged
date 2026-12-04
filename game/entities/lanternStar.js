(function (BOB) {
  'use strict';

  function getHomeStarParams(state) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    // Home lantern star glows warm gold in upper-right distance, dimmer as fog deepens
    var dim = 1 - (sys.currentFogTier - 1) * 0.08;
    return {
      x: BOB.CONST.VIEW_W * 0.88 - state.camera.x * 0.025,
      y: BOB.CONST.VIEW_H * 0.25 - state.camera.y * 0.02,
      coreRadius: 24 * dim,
      coronaRadius: 195 * dim,
      intensity: 0.92 * dim
    };
  }

  BOB.register('LanternStar', {
    getHomeStarParams: getHomeStarParams
  });
})(window.BOB);
