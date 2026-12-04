(function (BOB) {
  'use strict';

  function createRefitState() {
    return {
      tiers: {
        engine: 0,
        tank: 0,
        scanner: 0,
        hull: 0
      },
      installedIds: [],
      history: []
    };
  }

  function isInstalled(refitState, refitId) {
    return refitState.installedIds.indexOf(refitId) !== -1;
  }

  function getInstalledCount(refitState) {
    return refitState.installedIds.length;
  }

  function getLineTier(refitState, line) {
    return refitState.tiers[line] || 0;
  }

  function getStatusForRefit(refitState, refitDef, banked) {
    var curTier = getLineTier(refitState, refitDef.line);
    if (curTier >= refitDef.tier) return 'installed';
    if (curTier === refitDef.tier - 1) {
      return banked >= refitDef.price ? 'buyable' : 'affordable_soon';
    }
    return 'locked';
  }

  BOB.register('RefitState', {
    createRefitState: createRefitState,
    isInstalled: isInstalled,
    getInstalledCount: getInstalledCount,
    getLineTier: getLineTier,
    getStatusForRefit: getStatusForRefit
  });
})(window.BOB);
