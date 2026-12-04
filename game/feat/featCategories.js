// featCategories.js — the feats, by family: what kind of player are you?
// Sixty feats, five families: firsts (first find, first bank, first
// strand), chains (x4, x6, x8 — the milestones that matter), beacons
// (docked at each of the six), fog (deepest tier reached, the T5 find),
// rivals (beat one to a site, finish ahead of one), and mastery
// (1,000 banked, 60 sites, every refit line). The summary counts each
// family: how many unlocked, how many left, and the total bonus banked
// — the same numbers the debrief prints.
(function registerFeatCategories(BOB) {
  var FAMILIES = {
    firsts: { label: 'FIRSTS', desc: 'First find, first bank, first strand.' },
    chain: { label: 'CHAINS', desc: 'x4, x6, x8 — the milestones that matter.' },
    beacon: { label: 'BEACONS', desc: 'Docked at each of the six lights.' },
    fog: { label: 'FOG', desc: 'Deepest tier reached, the tier-5 find.' },
    rival: { label: 'RIVALS', desc: 'Beat one to a site, finish ahead of one.' },
    mastery: { label: 'MASTERY', desc: '1,000 banked, 60 sites, every refit line.' }
  };

  function familyFor(code) {
    if (!code) return 'mastery';
    if (code.indexOf('first') === 0) return 'firsts';
    if (code.indexOf('chain') === 0) return 'chain';
    if (code.indexOf('beacon') === 0) return 'beacon';
    if (code.indexOf('fog') === 0) return 'fog';
    if (code.indexOf('rival') === 0) return 'rival';
    return 'mastery';
  }

  function summarizeByCategory(state) {
    var feats = state.feats || {};
    var unlocked = feats.unlockedMap || {};
    var catalog = BOB.FeatsCatalog ? BOB.FeatsCatalog.listFeats() : [];
    var out = {};
    var families = Object.keys(FAMILIES);
    for (var i = 0; i < families.length; i++) {
      out[families[i]] = { label: FAMILIES[families[i]].label, total: 0, unlocked: 0 };
    }
    for (var j = 0; j < catalog.length; j++) {
      var family = familyFor(catalog[j].code);
      out[family].total++;
      if (unlocked[catalog[j].code]) out[family].unlocked++;
    }
    var total = catalog.length;
    var done = Object.keys(unlocked).length;
    out.total = total;
    out.unlocked = done;
    out.bonusBankedTotal = (feats.bonusBankedTotal || 0);
    return out;
  }

  BOB.register('FeatCategories', {
    summarizeByCategory: summarizeByCategory,
    familyFor: familyFor,
    FAMILIES: FAMILIES
  });
})(window.BOB);
