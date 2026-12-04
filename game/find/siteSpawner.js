(function (BOB) {
  'use strict';

  function layoutSystemSites(state, sys, isInitialStart) {
    var list = BOB.SiteState.getSitesForSystem(state, sys.id);
    // Scenic orbital positions around the focal world at (220, -45)
    // On initial start, site 0 sits right ahead of ship LV "PALE LANTERN" for 5-second onboarding!
    var slots = isInitialStart
      ? [
          { x: 34, y: 53 },
          { x: 370, y: 120 },
          { x: 140, y: -190 },
          { x: -245, y: 210 }
        ]
      : [
          { x: 165, y: 45 },
          { x: 405, y: 135 },
          { x: 90, y: -195 },
          { x: -165, y: 240 }
        ];

    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      var slot = slots[i % slots.length];
      var jitterX = Math.sin(sys.seedOffset + i * 2.1) * (isInitialStart && i === 0 ? 0 : 28);
      var jitterY = Math.cos(sys.seedOffset + i * 1.7) * (isInitialStart && i === 0 ? 0 : 22);
      s.x = slot.x + jitterX;
      s.y = slot.y + jitterY;
      if (i === 0 && !s.harvested) {
        s.revealed = true; // nearest glint always catches lantern light
      }
    }
    return list;
  }

  BOB.register('SiteSpawner', {
    layoutSystemSites: layoutSystemSites
  });
})(window.BOB);
