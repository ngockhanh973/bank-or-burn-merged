// findCollector.js — the harvest: fly over a glint, take the find.
// Harvesting is the game's verb: the ship flies within 62 units of a
// revealed site, and the find joins the chain. The value is base x
// chain x fog — computed once, here — plus the Navigator's +25% in fog
// tiers 1–2. The site is marked harvested, the discovery log gets a
// line, a popup shows the number, the chain milestones check, the
// rivals notice if they were racing here, and the 'find' event fires
// for the ledger. One function, one find, every number accounted for.
(function registerFindCollector(BOB) {
  function navigatorBonus(state, fogTier) {
    if (BOB.CrewTraits && typeof BOB.CrewTraits.findBonus === 'function') {
      try { return BOB.CrewTraits.findBonus(state, fogTier); } catch (err) { /* trait is best-effort */ }
    }
    if (!state.crew) return 1;
    var members = state.crew.members || [];
    for (var i = 0; i < members.length; i++) {
      if (members[i].id === 'navigator' && fogTier <= 2) return 1.25;
    }
    return 1;
  }

  function harvestSite(state, site) {
    if (!site || site.harvested) return null;
    var chain = state.chain || {};
    var fogTier = 1;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) fogTier = state.systems[i].currentFogTier || 1;
      }
    }
    var levelAfter = Math.min(8, (chain.level || 0) + 1);
    var base = site.baseValue || 10;
    var raw = BOB.ChainMultiplier
      ? BOB.ChainMultiplier.computeFindValue(base, levelAfter, fogTier)
      : Math.round(base * levelAfter * [1, 1.25, 1.5, 1.75, 2][fogTier - 1]);
    var value = Math.round(raw * navigatorBonus(state, fogTier));
    var find = {
      siteId: site.id,
      kindId: site.kindId,
      kindName: site.kindName,
      baseValue: base,
      value: value,
      chainLevel: levelAfter,
      fogTier: fogTier,
      sol: (state.clock && state.clock.sol) || 1
    };
    var entry = null;
    if (BOB.ChainState) {
      entry = BOB.ChainState.addFindToChain(chain, find);
    }
    site.harvested = true;
    site.harvestedAtSol = find.sol;
    site.harvestedValue = value;
    if (state.stats) {
      state.stats.findsCount = (state.stats.findsCount || 0) + 1;
      state.stats.maxChain = Math.max(state.stats.maxChain || 0, levelAfter);
      var deepest = state.stats.deepestFogTier || 1;
      state.stats.deepestFogTier = Math.max(deepest, fogTier);
    }
    if (BOB.DiscoveryLog) {
      try { BOB.DiscoveryLog.addEntry(state, { name: site.name, value: value, chainLevel: levelAfter, fogTier: fogTier, kind: 'find' }); } catch (err) { /* log is best-effort */ }
    }
    if (BOB.FindPopups) {
      try { BOB.FindPopups.add(state, site, value); } catch (err) { /* popup is best-effort */ }
    }
    if (BOB.ChainMilestones) {
      try { BOB.ChainMilestones.checkMilestones(state); } catch (err) { /* milestones are best-effort */ }
    }
    if (BOB.RivalEncounters) {
      try { BOB.RivalEncounters.onHarvest(state, site); } catch (err) { /* encounters are best-effort */ }
    }
    if (state.onboarding) state.onboarding.hasFoundFirst = true;
    if (BOB.Events) {
      try {
        BOB.Events.emit('find', {
          siteId: site.id,
          value: value,
          amount: value,
          chainLevel: levelAfter,
          fogTier: fogTier,
          kindId: site.kindId
        });
      } catch (err) { /* event is best-effort */ }
    }
    return { site: site, find: find, entry: entry, value: value };
  }

  BOB.register('FindCollector', {
    harvestSite: harvestSite,
    navigatorBonus: navigatorBonus
  });
})(window.BOB);
