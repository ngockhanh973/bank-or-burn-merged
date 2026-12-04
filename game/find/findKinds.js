// findKinds.js — the 18 find kinds in 4 value tiers.
// A kind is the smallest unit of the gamble: its base value is multiplied by
// the chain and by the fog tier where it was found. Tier values are the
// sim-calibrated audited numbers (base 951c6e8f): Glint 9, Cache 18,
// Relic 32, Wonder 52. A Cache at chain x7 in tier 3 is worth
// 18 x 7 x 1.5 = +189 — shot 1's number — and a Wonder at chain x8 in
// tier 5 is worth 52 x 8 x 2 = 832 gross, the single-find jackpot the
// whole run bends around.
(function registerFindKinds(BOB) {
  var TIERS = [
    { tier: 1, name: 'GLINT', baseValue: 9, color: '#7FE08A', shape: 'diamond',
      blurb: 'A cold green spark, barely out of the fog.' },
    { tier: 2, name: 'CACHE', baseValue: 18, color: '#4EA8A2', shape: 'hex',
      blurb: 'A sealed box, stencilled with a dead runner\u2019s mark.' },
    { tier: 3, name: 'RELIC', baseValue: 32, color: '#F5B942', shape: 'star',
      blurb: 'Old brass that still remembers being a map.' },
    { tier: 4, name: 'WONDER', baseValue: 52, color: '#FF7B54', shape: 'ring',
      blurb: 'The shoal kept this one for itself. It will not keep it twice.' }
  ];

  // id, tier, name, shape, note. One line per kind: the note is the line the
  // discovery log prints when the find lands.
  var KIND_ROWS = [
    ['glint', 1, 'Glint', 'diamond', 'First light off the fog — small, honest, spendable.'],
    ['mote', 1, 'Drift Mote', 'diamond', 'A mote of chart-dust, still warm from someone else\u2019s lamp.'],
    ['spark', 1, 'Lantern Spark', 'diamond', 'A spark that jumped the gap between two dead beacons.'],
    ['shard', 1, 'Glass Shard', 'diamond', 'Shipyard glass, fog-frosted, edge still sharp.'],
    ['wisp', 1, 'Fog Wisp', 'diamond', 'It dissolves when you look straight at it. Bank it fast.'],
    ['cache', 2, 'Cache', 'hex', 'A runner\u2019s cache, buried under a drift of chart-ash.'],
    ['coffer', 2, 'Drowned Coffer', 'hex', 'Weighs like regret. Opens like a promise.'],
    ['bell', 2, 'Salt Bell', 'hex', 'It rang once, for a ship that is not here anymore.'],
    ['chart', 2, 'Torn Chart', 'hex', 'Half a chart is still a chart — the good half.'],
    ['lens', 2, 'Dead Lens', 'hex', 'A survey lens, fogged on the inside. The fog got in.'],
    ['relic', 3, 'Relic', 'star', 'Brass, bone and a prayer, bolted together by hand.'],
    ['astrolabe', 3, 'Brass Astrolabe', 'star', 'It still points at a home port that burned down.'],
    ['choir', 3, 'Salt Choir', 'star', 'Five bells that only ring in each other\u2019s company.'],
    ['eye', 3, 'Patient Eye', 'star', 'A storm that has watched the same spot for nine hundred years.'],
    ['anchor', 3, 'Gallow Anchor', 'star', 'Heavy enough to hold a whole run steady. For a while.'],
    ['wonder', 4, 'Wonder', 'ring', 'The fog parts for this one. Even the fog is curious.'],
    ['hollowstar', 4, 'Hollow Star', 'ring', 'A dead star, hollowed out, full of charts.'],
    ['firstlight', 4, 'First Light', 'ring', 'The first light the shoal ever kept. Worth the whole gamble.']
  ];

  function tierDef(tier) {
    for (var i = 0; i < TIERS.length; i++) {
      if (TIERS[i].tier === tier) return TIERS[i];
    }
    return TIERS[0];
  }

  function buildKind(row) {
    var tier = tierDef(row[1]);
    return {
      id: row[0],
      tier: row[1],
      name: row[2],
      kindName: row[2],
      shape: row[3] || tier.shape,
      baseValue: tier.baseValue,
      color: tier.color,
      tierName: tier.name,
      blurb: tier.blurb,
      note: row[4] || tier.blurb
    };
  }

  var KINDS = KIND_ROWS.map(buildKind);
  var BY_ID = {};
  KINDS.forEach(function (kind) { BY_ID[kind.id] = kind; });

  function listAll() {
    return KINDS.slice();
  }

  function getById(id) {
    if (BY_ID[id]) return BY_ID[id];
    return KINDS[0];
  }

  function getByTier(tier) {
    var out = [];
    for (var i = 0; i < KINDS.length; i++) {
      if (KINDS[i].tier === tier) out.push(KINDS[i]);
    }
    return out;
  }

  function pickForSlot(rng, tier) {
    var pool = getByTier(tier);
    if (!pool.length) pool = KINDS;
    if (rng && typeof rng.pick === 'function') return rng.pick(pool);
    return pool[0];
  }

  BOB.register('FindKinds', {
    listAll: listAll,
    getById: getById,
    getByTier: getByTier,
    pickForSlot: pickForSlot,
    tierDef: tierDef,
    TIER_COUNT: 4,
    KIND_COUNT: KINDS.length
  });
})(window.BOB);
