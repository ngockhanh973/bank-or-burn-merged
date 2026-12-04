(function (BOB) {
  'use strict';

  var SITE_PREFIXES = [
    'North', 'South', 'East', 'West', 'Upper', 'Lower', 'Outer', 'Inner',
    'Sunken', 'Gilded', 'Quiet', 'Broken', 'Drifting', 'Amber', 'Teal', 'Pale'
  ];

  var SITE_NOUNS = [
    'Shoal', 'Cairn', 'Spire', 'Wreck', 'Arch', 'Vault',
    'Eddy', 'Drift', 'Relay', 'Basin', 'Ridge', 'Lens'
  ];

  function pickKindForSlot(systemIndex, slotIndex, baseFogTier) {
    var glints = BOB.FindKinds.getByTier('Glint');
    var caches = BOB.FindKinds.getByTier('Cache');
    var relics = BOB.FindKinds.getByTier('Relic');
    var wonders = BOB.FindKinds.getByTier('Wonder');

    // Every system gets 4 sites -> 24 x 4 = 96 sites total!
    // Inner T1/T2 systems: mostly Glints (10) & Caches (25) so net/loop stays ~220-260
    // Mid T3 systems: Glint, Cache, Cache, Relic (60)
    // Outer T4/T5 systems: Cache, Relic (60), Relic (60), Wonder (120) — huge risk/reward!
    if (slotIndex === 0) {
      return baseFogTier >= 4
        ? caches[(systemIndex + slotIndex) % caches.length]
        : glints[(systemIndex + slotIndex) % glints.length];
    }
    if (slotIndex === 1) {
      return baseFogTier >= 2
        ? caches[(systemIndex * 2 + 1) % caches.length]
        : glints[(systemIndex + 2) % glints.length];
    }
    if (slotIndex === 2) {
      if (baseFogTier >= 4) {
        return relics[(systemIndex + 2) % relics.length];
      }
      return caches[(systemIndex + 3) % caches.length];
    }
    // Slot 3
    if (baseFogTier >= 5 || (baseFogTier === 4 && systemIndex % 2 === 0)) {
      return wonders[systemIndex % wonders.length];
    }
    if (baseFogTier >= 3) {
      return relics[(systemIndex + 1) % relics.length];
    }
    return caches[(systemIndex + 1) % caches.length];
  }

  function createRunSites(systems, rng) {
    var sites = [];
    var counter = 1;

    for (var i = 0; i < systems.length; i++) {
      var sys = systems[i];
      for (var s = 0; s < 4; s++) {
        var kind = pickKindForSlot(i, s, sys.baseFogTier);
        var pref = SITE_PREFIXES[(i * 3 + s * 5) % SITE_PREFIXES.length];
        var noun = SITE_NOUNS[(i * 2 + s * 7) % SITE_NOUNS.length];
        var siteName =
          i === 0 && s === 0
            ? 'Saltspire Glint'
            : i === 9 && s === 2
            ? 'Hollow Star Vault'
            : pref + ' ' + noun;

        sites.push({
          id: 'site-' + (counter < 10 ? '0' : '') + counter,
          index: counter - 1,
          systemId: sys.id,
          systemName: sys.name,
          slotIndex: s,
          name: siteName,
          kindId: kind.id,
          kindName: kind.name,
          tier: kind.tier,
          baseValue: kind.base,
          color: kind.color,
          shape: kind.shape,
          note: kind.note,
          x: 0,
          y: 0,
          revealed: i === 0 && s === 0, // First glint at run start is immediately glowing!
          harvested: false,
          pulsePhase: rng.range(0, 6.28),
          harvestedAtSol: null,
          harvestedValue: 0
        });
        counter += 1;
      }
    }
    return sites;
  }

  BOB.register('SitesCatalog', {
    createRunSites: createRunSites
  });
})(window.BOB);
