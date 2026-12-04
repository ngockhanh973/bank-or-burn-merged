// featTracker.js — watches the run and unlocks feats.
// Every feat is one check against live state: the chain, the ledger, the
// harvested sites, the oil tank, the rivals. When a feat completes, the
// tracker pays its +25 reward as a real bank event in the run ledger —
// never as a bare number added to state.banked — so the debrief can show
// exactly where every chart came from. evaluateAll returns the feats that
// unlocked on this call, so the caller can toast them once.
(function registerFeatTracker(BOB) {
  function createFeatState() {
    return {
      unlockedMap: {},
      unlockedIds: [],
      bonusBankedTotal: 0,
      eval: {
        atEight: false,
        chain8Count: 0,
        oilEmptySeen: false,
        wallSeen: false,
        rivalLeadSeen: false,
        rivalTopSeen: false
      }
    };
  }

  function ledgerEntries(state) {
    if (state.runLedger && state.runLedger.entries) return state.runLedger.entries;
    return [];
  }

  function bankedTotal(state) {
    if (state.runLedger && state.runLedger.totals) return state.runLedger.totals.bankedTotal || 0;
    return state.banked || 0;
  }

  function harvestedSites(state) {
    var out = [];
    if (!state.sites) return out;
    for (var i = 0; i < state.sites.length; i++) {
      if (state.sites[i].harvested) out.push(state.sites[i]);
    }
    return out;
  }

  function findEvents(state) {
    var out = [];
    var entries = ledgerEntries(state);
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].kind === 'find') out.push(entries[i]);
    }
    return out;
  }

  function bankEvents(state) {
    var out = [];
    var entries = ledgerEntries(state);
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].kind === 'bank') out.push(entries[i]);
    }
    return out;
  }

  function checkFeat(feat, state) {
    var stats = state.stats || {};
    var chain = state.chain || {};
    var clock = state.clock || {};
    var feats = state.feats || {};
    var ev = feats.eval || {};
    var target = feat.target;
    switch (feat.code) {
      case 'chain':
        return (chain.level || 0) >= target;
      case 'chain8twice':
        return (ev.chain8Count || 0) >= target;
      case 'hold':
        return (chain.totalHoldValue || 0) >= target;
      case 'singleBank':
        return (stats.maxSingleBank || 0) >= target;
      case 'banks':
        return (stats.banksCount || 0) >= target;
      case 'banked':
        return bankedTotal(state) >= target;
      case 'fogFind': {
        var finds = findEvents(state);
        for (var i = 0; i < finds.length; i++) {
          if ((finds[i].fogTier || 1) >= target) return true;
        }
        return false;
      }
      case 'deepEight': {
        var deep = findEvents(state);
        for (var j = 0; j < deep.length; j++) {
          if ((deep[j].fogTier || 1) >= 5 && (deep[j].chainLevel || 0) >= 8) return true;
        }
        return false;
      }
      case 'fogFinds': {
        var n = 0;
        var f5 = findEvents(state);
        for (var k = 0; k < f5.length; k++) {
          if ((f5[k].fogTier || 1) >= 5) n++;
        }
        return n >= target;
      }
      case 'deepestFog':
        return (stats.deepestFogTier || 1) >= target;
      case 'wallDodge':
        return !!ev.wallSeen;
      case 'merrowEarly': {
        var banks = bankEvents(state);
        for (var b = 0; b < banks.length; b++) {
          if (banks[b].systemId === 'sys-02' && (banks[b].sol || 99) < 3) return true;
        }
        return false;
      }
      case 'sites':
        return harvestedSites(state).length >= target;
      case 'systems':
        return (stats.systemsVisited || 0) >= target;
      case 'finds':
        return (stats.findsCount || 0) >= target;
      case 'wonder': {
        var sites = harvestedSites(state);
        for (var w = 0; w < sites.length; w++) {
          if (sites[w].kindId === 'wonder') return true;
        }
        return false;
      }
      case 'jumps':
        return (stats.jumpsCount || 0) >= target;
      case 'burned':
        return (stats.chartsBurned || 0) >= target;
      case 'farJumps':
        return ((state.burnLedger && state.burnLedger.farJumps) || 0) >= target;
      case 'refits':
        return ((state.refits && state.refits.installedIds) || []).length >= target;
      case 'refitTier': {
        var installed = (state.refits && state.refits.installedIds) || [];
        for (var r = 0; r < installed.length; r++) {
          var refit = BOB.RefitCatalog.getById(installed[r]);
          if (refit && refit.tier >= target) return true;
        }
        return false;
      }
      case 'engineTier':
        return ((state.refits && state.refits.tiers && state.refits.tiers.engine) || 0) >= target;
      case 'cleanWin':
        return bankedTotal(state) >= 1000 && (stats.strandsCount || 0) === 0;
      case 'strands':
        return (stats.strandsCount || 0) >= target;
      case 'oilEmpty':
        return !!ev.oilEmptySeen;
      case 'oilBought':
        return (stats.oilBought || 0) >= target;
      case 'sol':
        return (clock.sol || 1) >= target;
      case 'lastLightBank': {
        var lb = bankEvents(state);
        for (var l = 0; l < lb.length; l++) {
          if ((lb[l].sol || 0) === 6) return true;
        }
        return false;
      }
      case 'cleanBank':
        return bankedTotal(state) >= target && (stats.strandsCount || 0) === 0;
      case 'rivalLead':
        return !!ev.rivalLeadSeen;
      case 'rivalSite':
        return ((state.rivals && state.rivals.beatToSiteCount) || 0) >= target;
      case 'rivalTop':
        return !!ev.rivalTopSeen;
      case 'rivalsBeaten':
        return state.mode === 'debrief' && state.rivals && state.rivals.playerRank === 1;
      case 'rivalRun':
        return state.mode === 'debrief' && !!(state.rivals && state.rivals.list && state.rivals.list.length);
      default:
        return false;
    }
  }

  function updateEvalFlags(state) {
    var feats = state.feats;
    if (!feats || !feats.eval) return;
    var ev = feats.eval;
    var chain = state.chain || {};
    if ((chain.level || 0) >= 8 && !ev.atEight) {
      ev.atEight = true;
      ev.chain8Count = (ev.chain8Count || 0) + 1;
    } else if ((chain.level || 0) < 8) {
      ev.atEight = false;
    }
    if (state.oil && state.oil.current === 0) ev.oilEmptySeen = true;
    if (state.fogWall && (state.fogWall.wallScreenFraction || 0) > 0.4) ev.wallSeen = true;
    if (state.rivals && state.rivals.list && state.rivals.list.length) {
      var playerBanked = bankedTotal(state);
      var leading = true;
      var topAtSol3 = (state.clock && state.clock.sol >= 3);
      for (var i = 0; i < state.rivals.list.length; i++) {
        if ((state.rivals.list[i].banked || 0) >= playerBanked) leading = false;
      }
      if (leading) {
        ev.rivalLeadSeen = true;
        if (topAtSol3) ev.rivalTopSeen = true;
      }
    }
  }

  function evaluateAll(state) {
    if (!state.feats) state.feats = createFeatState();
    updateEvalFlags(state);
    var newly = [];
    var all = BOB.FeatsCatalog.listAll();
    for (var i = 0; i < all.length; i++) {
      var feat = all[i];
      if (state.feats.unlockedMap[feat.id]) continue;
      if (checkFeat(feat, state)) {
        state.feats.unlockedMap[feat.id] = true;
        state.feats.unlockedIds.push(feat.id);
        state.feats.bonusBankedTotal += feat.reward;
        BOB.FeatRewards.grantReward(state, feat);
        newly.push(feat);
        if (state.featToast && state.featToast.queue) {
          state.featToast.queue.push({ featId: feat.id, name: feat.name, reward: feat.reward });
        }
      }
    }
    return newly;
  }

  BOB.register('FeatTracker', {
    createFeatState: createFeatState,
    evaluateAll: evaluateAll,
    checkFeat: checkFeat,
    updateEvalFlags: updateEvalFlags
  });
})(window.BOB);
