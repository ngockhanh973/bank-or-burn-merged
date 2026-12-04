(function (BOB) {
  'use strict';

  function collectSite(state, site) {
    if (!site || site.harvested) return null;

    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var fogTier = sys.currentFogTier || 1;
    var chainBefore = state.chain.level;
    var value = BOB.ChainMultiplier.computeFindValue(site.baseValue, chainBefore, fogTier);

    site.harvested = true;
    site.revealed = true;
    site.harvestedAtSol = state.clock.sol;
    site.harvestedValue = value;

    var record = {
      id: site.id,
      siteName: site.name,
      kindName: site.kindName,
      tier: site.tier,
      systemId: sys.id,
      systemName: sys.name,
      base: site.baseValue,
      chainAtFind: chainBefore,
      fogTier: fogTier,
      value: value,
      sol: state.clock.sol
    };

    var newChain = BOB.ChainState.addFindToChain(state.chain, record);
    state.stats.findsCount += 1;
    state.onboarding.hasFoundFirst = true;

    BOB.FindPopups.spawn(
      state.findPopups,
      site.x,
      site.y - 24,
      'FOUND +' + BOB.Math2D.formatNumber(value) + ' · CHAIN x' + newChain,
      BOB.CONST.PALETTE.glintBright,
      1.75
    );

    BOB.DiscoveryLog.addEntry(state.discoveryLog, {
      sol: state.clock.sol,
      systemName: sys.name,
      text: 'S' + state.clock.sol + ' ' + sys.name + ' ' + site.kindName + ' +' + value + ' at chain x' + chainBefore,
      type: 'find',
      value: value
    });

    BOB.Events.emit('find', {
      state: state,
      site: site,
      findRecord: record,
      newChain: newChain
    });

    state.candidateRoutes = BOB.RoutePlanner.computeRoutes(state);
    return record;
  }

  function checkPickups(state, dt) {
    var pickupR = BOB.CONST.SITE_PICKUP_RADIUS;
    var prowX = state.ship.x + Math.cos(state.ship.angle) * 56;
    var prowY = state.ship.y + Math.sin(state.ship.angle) * 56;
    for (var i = 0; i < state.activeSystemSites.length; i++) {
      var site = state.activeSystemSites[i];
      site.pulsePhase += dt * 3.2;
      if (site.harvested) continue;

      var dCenter = BOB.Math2D.dist(state.ship.x, state.ship.y, site.x, site.y);
      var dProw = BOB.Math2D.dist(prowX, prowY, site.x, site.y);
      if (dCenter <= pickupR || dProw <= pickupR * 0.82) {
        collectSite(state, site);
      }
    }
  }

  BOB.register('FindCollector', {
    collectSite: collectSite,
    checkPickups: checkPickups
  });
})(window.BOB);
