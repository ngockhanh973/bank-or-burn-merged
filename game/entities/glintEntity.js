(function (BOB) {
  'use strict';

  function getGlintVisualSpec(site) {
    if (site.tier === 'Wonder') {
      return { radius: 22, rings: 3, glowRadius: 56, labelColor: '#FFE49E' };
    }
    if (site.tier === 'Relic') {
      return { radius: 18, rings: 2, glowRadius: 46, labelColor: '#F5B942' };
    }
    if (site.tier === 'Cache') {
      return { radius: 15, rings: 2, glowRadius: 38, labelColor: '#A6FFD4' };
    }
    return { radius: 13, rings: 1, glowRadius: 34, labelColor: '#5BE8A5' };
  }

  BOB.register('GlintEntity', {
    getGlintVisualSpec: getGlintVisualSpec
  });
})(window.BOB);
