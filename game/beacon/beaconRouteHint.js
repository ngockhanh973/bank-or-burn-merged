(function (BOB) {
  'use strict';

  function findNearestLitBeacon(state) {
    var curSys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var best = null;
    var bestDist = Infinity;

    for (var i = 0; i < state.beacons.length; i++) {
      var b = state.beacons[i];
      if (b.status === 'swallowed') continue;
      var sys = BOB.GameState.getSystemById(state, b.systemId);
      var d = BOB.Math2D.dist(curSys.mapX, curSys.mapY, sys.mapX, sys.mapY);
      if (d < bestDist) {
        bestDist = d;
        var price =
          sys.id === curSys.id
            ? { chartsCost: 0, oilCost: 4 }
            : BOB.JumpCost.computeJumpPrice(state, curSys, sys);
        best = {
          beacon: b,
          systemId: sys.id,
          systemName: sys.name,
          mapDist: d,
          inCurrentSystem: sys.id === curSys.id,
          chartsToReturn: price.chartsCost,
          oilEstimate: price.oilCost
        };
      }
    }
    return best;
  }

  BOB.register('BeaconRouteHint', {
    findNearestLitBeacon: findNearestLitBeacon
  });
})(window.BOB);
