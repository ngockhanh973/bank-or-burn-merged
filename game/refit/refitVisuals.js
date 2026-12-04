(function (BOB) {
  'use strict';

  function getShipVisualFlags(refitState) {
    return {
      engineTier: BOB.RefitState.getLineTier(refitState, 'engine'),
      tankTier: BOB.RefitState.getLineTier(refitState, 'tank'),
      scannerTier: BOB.RefitState.getLineTier(refitState, 'scanner'),
      hullTier: BOB.RefitState.getLineTier(refitState, 'hull')
    };
  }

  BOB.register('RefitVisuals', {
    getShipVisualFlags: getShipVisualFlags
  });
})(window.BOB);
