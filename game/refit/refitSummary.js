(function (BOB) {
  'use strict';

  function formatCompact(refitState) {
    return (
      'ENG T' +
      refitState.tiers.engine +
      ' · TNK T' +
      refitState.tiers.tank +
      ' · SCN T' +
      refitState.tiers.scanner +
      ' · HUL T' +
      refitState.tiers.hull
    );
  }

  function formatCountBadge(refitState) {
    return BOB.RefitState.getInstalledCount(refitState) + '/12';
  }

  BOB.register('RefitSummary', {
    formatCompact: formatCompact,
    formatCountBadge: formatCountBadge
  });
})(window.BOB);
