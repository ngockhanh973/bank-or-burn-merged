// featProgress.js — how close is the next feat, in one honest number.
// The feats panel shows more than a count: for every locked feat it shows
// progress toward its target, so the player always has a next thing to
// chase. Progress comes from the same live state the tracker checks, so
// the panel never disagrees with the unlock itself.
(function registerFeatProgress(BOB) {
  function currentFor(feat, state) {
    var stats = state.stats || {};
    var chain = state.chain || {};
    var clock = state.clock || {};
    var ev = (state.feats && state.feats.eval) || {};
    switch (feat.code) {
      case 'chain':
        return chain.level || 0;
      case 'chain8twice':
        return ev.chain8Count || 0;
      case 'hold':
        return chain.totalHoldValue || 0;
      case 'singleBank':
        return stats.maxSingleBank || 0;
      case 'banks':
        return stats.banksCount || 0;
      case 'banked':
        if (state.runLedger && state.runLedger.totals) return state.runLedger.totals.bankedTotal || 0;
        return state.banked || 0;
      case 'fogFind': {
        var best = 0;
        var entries = (state.runLedger && state.runLedger.entries) || [];
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].kind === 'find') best = Math.max(best, entries[i].fogTier || 1);
        }
        return best;
      }
      case 'deepEight':
        return BOB.FeatTracker.checkFeat(feat, state) ? 1 : 0;
      case 'fogFinds': {
        var n = 0;
        var list = (state.runLedger && state.runLedger.entries) || [];
        for (var j = 0; j < list.length; j++) {
          if (list[j].kind === 'find' && (list[j].fogTier || 1) >= 5) n++;
        }
        return n;
      }
      case 'deepestFog':
        return stats.deepestFogTier || 1;
      case 'wallDodge':
        return ev.wallSeen ? 1 : 0;
      case 'merrowEarly':
        return BOB.FeatTracker.checkFeat(feat, state) ? 1 : 0;
      case 'sites': {
        var s = 0;
        if (state.sites) {
          for (var k = 0; k < state.sites.length; k++) {
            if (state.sites[k].harvested) s++;
          }
        }
        return s;
      }
      case 'systems':
        return stats.systemsVisited || 0;
      case 'finds':
        return stats.findsCount || 0;
      case 'wonder': {
        var w = 0;
        if (state.sites) {
          for (var m = 0; m < state.sites.length; m++) {
            if (state.sites[m].harvested && state.sites[m].kindId === 'wonder') w++;
          }
        }
        return w;
      }
      case 'jumps':
        return stats.jumpsCount || 0;
      case 'burned':
        return stats.chartsBurned || 0;
      case 'farJumps':
        return (state.burnLedger && state.burnLedger.farJumps) || 0;
      case 'refits':
        return ((state.refits && state.refits.installedIds) || []).length;
      case 'refitTier': {
        var top = 0;
        var installed = (state.refits && state.refits.installedIds) || [];
        for (var r = 0; r < installed.length; r++) {
          var refit = BOB.RefitCatalog.getById(installed[r]);
          if (refit) top = Math.max(top, refit.tier);
        }
        return top;
      }
      case 'engineTier':
        return (state.refits && state.refits.tiers && state.refits.tiers.engine) || 0;
      case 'cleanWin':
        return BOB.FeatTracker.checkFeat(feat, state) ? 1 : 0;
      case 'strands':
        return stats.strandsCount || 0;
      case 'oilEmpty':
        return ev.oilEmptySeen ? 1 : 0;
      case 'oilBought':
        return stats.oilBought || 0;
      case 'sol':
        return clock.sol || 1;
      case 'lastLightBank':
        return BOB.FeatTracker.checkFeat(feat, state) ? 1 : 0;
      case 'cleanBank':
        return (stats.strandsCount || 0) === 0 ? Math.min(feat.target, (state.runLedger && state.runLedger.totals ? state.runLedger.totals.bankedTotal : state.banked) || 0) : 0;
      case 'rivalLead':
        return ev.rivalLeadSeen ? 1 : 0;
      case 'rivalSite':
        return (state.rivals && state.rivals.beatToSiteCount) || 0;
      case 'rivalTop':
        return ev.rivalTopSeen ? 1 : 0;
      case 'rivalsBeaten':
        return BOB.FeatTracker.checkFeat(feat, state) ? 1 : 0;
      case 'rivalRun':
        return BOB.FeatTracker.checkFeat(feat, state) ? 1 : 0;
      default:
        return 0;
    }
  }

  function getProgress(state) {
    var all = BOB.FeatsCatalog.listAll();
    var unlocked = (state.feats && state.feats.unlockedIds) || [];
    var unlockedSet = {};
    unlocked.forEach(function (id) { unlockedSet[id] = true; });
    var byCategory = {};
    var next = [];
    for (var i = 0; i < all.length; i++) {
      var feat = all[i];
      var done = !!unlockedSet[feat.id];
      var current = done ? feat.target : currentFor(feat, state);
      var frac = feat.target > 0 ? Math.max(0, Math.min(1, current / feat.target)) : (done ? 1 : 0);
      byCategory[feat.category] = byCategory[feat.category] || { total: 0, unlocked: 0 };
      byCategory[feat.category].total++;
      if (done) byCategory[feat.category].unlocked++;
      else if (frac > 0) next.push({ feat: feat, current: current, frac: frac });
    }
    next.sort(function (a, b) { return b.frac - a.frac; });
    return {
      unlockedCount: unlocked.length,
      totalCount: all.length,
      byCategory: byCategory,
      nextThree: next.slice(0, 3).map(function (item) {
        return {
          id: item.feat.id,
          name: item.feat.name,
          category: item.feat.category,
          current: item.current,
          target: item.feat.target,
          frac: item.frac,
          line: item.feat.name + ' — ' + item.current + '/' + item.feat.target
        };
      })
    };
  }

  BOB.register('FeatProgress', {
    getProgress: getProgress,
    currentFor: currentFor
  });
})(window.BOB);
