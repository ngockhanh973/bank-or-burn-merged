(function (BOB) {
  'use strict';

  function createScanState() {
    return {
      active: false,
      radius: 0,
      maxRadius: BOB.CONST.SCAN_BASE_RADIUS,
      originX: 0,
      originY: 0,
      alpha: 0,
      cooldown: 0,
      totalPings: 0,
      highlightedSiteIds: [],
      bearingAngle: null
    };
  }

  function triggerScan(state) {
    var scan = state.scanPing;
    if (scan.cooldown > 0) return false;

    var mult = BOB.RefitEffects.getScannerRadiusMultiplier(state.refits);
    scan.active = true;
    scan.radius = 28;
    scan.maxRadius = Math.round(BOB.CONST.SCAN_BASE_RADIUS * mult);
    scan.originX = state.ship.x;
    scan.originY = state.ship.y;
    scan.alpha = 1.0;
    scan.cooldown = BOB.CONST.SCAN_COOLDOWN_SEC;
    scan.totalPings += 1;
    scan.highlightedSiteIds.length = 0;
    state.onboarding.hasScanned = true;

    // Reveal 1-3 nearest unharvested glints & compute bearing to closest one
    var open = [];
    for (var i = 0; i < state.activeSystemSites.length; i++) {
      var s = state.activeSystemSites[i];
      if (s.harvested) continue;
      var d = BOB.Math2D.dist(state.ship.x, state.ship.y, s.x, s.y);
      open.push({ site: s, dist: d });
    }
    open.sort(function (a, b) {
      return a.dist - b.dist;
    });

    var revealedCount = Math.min(3, open.length);
    for (var k = 0; k < revealedCount; k++) {
      open[k].site.revealed = true;
      scan.highlightedSiteIds.push(open[k].site.id);
    }

    if (open.length > 0) {
      scan.bearingAngle = BOB.Math2D.angleTo(state.ship.x, state.ship.y, open[0].site.x, open[0].site.y);
    } else {
      scan.bearingAngle = null;
    }

    BOB.Events.emit('scanPing', {
      state: state,
      revealedCount: revealedCount
    });
    return true;
  }

  function updateScan(state, dt) {
    var scan = state.scanPing;
    if (scan.cooldown > 0) {
      scan.cooldown = Math.max(0, scan.cooldown - dt);
    }
    if (!scan.active) return;

    scan.radius += (scan.maxRadius * 1.15) * dt;
    scan.alpha = BOB.Math2D.clamp(1 - scan.radius / scan.maxRadius, 0, 1);

    if (scan.radius >= scan.maxRadius) {
      scan.active = false;
      scan.alpha = 0;
    }
  }

  BOB.register('ScanPing', {
    createScanState: createScanState,
    triggerScan: triggerScan,
    updateScan: updateScan
  });
})(window.BOB);
