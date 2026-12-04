(function (BOB) {
  'use strict';

  function estimateSystemNextFind(state, targetSys) {
    var fogTier = targetSys.currentFogTier || targetSys.baseFogTier || 1;
    var chain = state.chain.level;
    var base = 0;
    var count = 0;
    for (var i = 0; i < state.sites.length; i++) {
      var s = state.sites[i];
      if (s.systemId === targetSys.id && !s.harvested) {
        base += s.baseValue;
        count += 1;
      }
    }
    var avgBase = count > 0 ? base / count : 20;
    return {
      expectedFind: BOB.ChainMultiplier.computeFindValue(avgBase, chain, fogTier),
      openSites: count
    };
  }

  function pickCandidateByBand(candidates, band, fallbackPool) {
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i].price.band === band) {
        return candidates[i];
      }
    }
    for (var j = 0; j < fallbackPool.length; j++) {
      if (!fallbackPool[j]._picked) {
        return fallbackPool[j];
      }
    }
    return null;
  }

  function computeRoutes(state) {
    var fromSys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var all = [];

    for (var i = 0; i < state.systems.length; i++) {
      var target = state.systems[i];
      if (target.id === fromSys.id) continue;
      var price = BOB.JumpCost.computeJumpPrice(state, fromSys, target);
      var est = estimateSystemNextFind(state, target);
      var d = BOB.Math2D.dist(fromSys.mapX, fromSys.mapY, target.mapX, target.mapY);
      var hasLitBeacon = false;
      if (target.beaconId) {
        var b = BOB.BeaconState.getBeaconById(state, target.beaconId);
        hasLitBeacon = !!(b && b.status !== 'swallowed');
      }

      // Rank candidates: prefer open sites, beacons when hold is large, varied fog tiers
      var score =
        est.openSites * 28 +
        (hasLitBeacon && state.chain.totalHoldValue > 180 ? 55 : 0) +
        (price.band === 'far' ? target.currentFogTier * 22 : 0) -
        d * 18;

      all.push({
        fromSystemId: fromSys.id,
        toSystemId: target.id,
        toSystem: target,
        distance: d,
        price: price,
        fogTier: target.currentFogTier,
        fogMult: BOB.ChainMultiplier.getFogMult(target.currentFogTier),
        expectedFind: est.expectedFind,
        openSites: est.openSites,
        hasLitBeacon: hasLitBeacon,
        score: score,
        _picked: false
      });
    }

    all.sort(function (a, b) {
      return b.score - a.score;
    });

    var nearPick = pickCandidateByBand(all, 'near', all);
    if (nearPick) nearPick._picked = true;
    var midPick = pickCandidateByBand(all, 'mid', all);
    if (midPick) midPick._picked = true;
    var farPick = pickCandidateByBand(all, 'far', all);
    if (farPick) farPick._picked = true;

    var picks = [nearPick, midPick, farPick].filter(Boolean);
    var labels = [
      { key: 'A', title: 'ROUTE A — NEAR LANE', riskTag: 'SAFE' },
      { key: 'B', title: 'ROUTE B — MID DRIFT', riskTag: 'BALANCED' },
      { key: 'C', title: 'ROUTE C — FAR BURN', riskTag: 'RISK' }
    ];

    var result = [];
    for (var k = 0; k < picks.length; k++) {
      var p = picks[k];
      var meta = labels[k];
      result.push({
        routeKey: meta.key,
        title: meta.title,
        riskTag: p.fogTier >= 4 ? 'RISK' : meta.riskTag,
        fromSystemId: p.fromSystemId,
        toSystemId: p.toSystemId,
        toSystemName: p.toSystem.name,
        chartsCost: p.price.chartsCost,
        oilCost: p.price.oilCost,
        solCost: p.price.solCost,
        fogTier: p.fogTier,
        fogMult: p.fogMult,
        expectedFind: p.expectedFind,
        openSites: p.openSites,
        hasLitBeacon: p.hasLitBeacon,
        canJump: p.price.canJump,
        reason: p.price.reason,
        band: p.price.band
      });
    }
    return result;
  }

  BOB.register('RoutePlanner', {
    computeRoutes: computeRoutes,
    estimateSystemNextFind: estimateSystemNextFind
  });
})(window.BOB);
