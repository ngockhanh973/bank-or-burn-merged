(function (BOB) {
  'use strict';

  function computeLanternGlow(state) {
    var baseRadius = 210 + (state.chain.level - 1) * 14;
    var scanBoost = state.scanPing.active ? 55 * state.scanPing.alpha : 0;
    var flicker = 1.0;

    if (state.oil.empty) {
      flicker = 0.25 + 0.1 * Math.sin(state.time * 17);
    } else if (state.oil.critical) {
      flicker = 0.68 + 0.22 * Math.sin(state.time * 13);
    } else {
      flicker = 0.94 + 0.06 * Math.sin(state.time * 3.4);
    }

    return {
      radius: (baseRadius + scanBoost) * flicker,
      alpha: state.oil.empty ? 0.14 : 0.34 * flicker,
      colorCore: state.chain.level >= 6 ? 'rgba(255, 224, 140, 0.50)' : 'rgba(245, 185, 66, 0.42)'
    };
  }

  BOB.register('LanternLight', {
    computeLanternGlow: computeLanternGlow
  });
})(window.BOB);
