(function (BOB) {
  'use strict';

  function getOilBurnMultiplier(refitState) {
    var t = BOB.RefitState.getLineTier(refitState, 'engine');
    if (t === 0) return 1.0;
    var def = BOB.RefitCatalog.getByLineTier('engine', t);
    return 1.0 - (def ? def.value : 0);
  }

  function getOilTankBonus(refitState) {
    var t = BOB.RefitState.getLineTier(refitState, 'tank');
    if (t === 0) return 0;
    var def = BOB.RefitCatalog.getByLineTier('tank', t);
    return def ? def.value : 0;
  }

  function getScannerRadiusMultiplier(refitState) {
    var t = BOB.RefitState.getLineTier(refitState, 'scanner');
    if (t === 0) return 1.0;
    var def = BOB.RefitCatalog.getByLineTier('scanner', t);
    return 1.0 + (def ? def.value : 0);
  }

  function getFogDriftMultiplier(refitState) {
    var t = BOB.RefitState.getLineTier(refitState, 'hull');
    if (t === 0) return 1.0;
    var def = BOB.RefitCatalog.getByLineTier('hull', t);
    return 1.0 - (def ? def.value : 0);
  }

  BOB.register('RefitEffects', {
    getOilBurnMultiplier: getOilBurnMultiplier,
    getOilTankBonus: getOilTankBonus,
    getScannerRadiusMultiplier: getScannerRadiusMultiplier,
    getFogDriftMultiplier: getFogDriftMultiplier
  });
})(window.BOB);
