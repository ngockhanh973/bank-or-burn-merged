// sitesCatalog.js — the 96 sites, four per system.
// A site is one place worth flying to. Its value comes from its kind; its
// position comes from a hash of (system, slot), so the layout is identical
// every run of the same seed — the star chart never lies about where a site
// is. Four sites per system, kinds spread so every system holds at least one
// Glint (the first find of a chain) and the deep systems hold the Wonders.
//   row: [systemIndex, slotIndex, kindId, name, note]
(function registerSitesCatalog(BOB) {
  var SITE_ROWS = [
    [0, 0, 'glint', 'Saltspire Glint', 'First light off the home water.'],
    [0, 1, 'cache', 'Harbour Cache', 'A runner\u2019s cache, buried under harbour ash.'],
    [0, 2, 'mote', 'Lamp Mote', 'A mote of chart-dust, still warm.'],
    [0, 3, 'bell', 'Home Bell', 'It rang once, for a ship that came back.'],
    [1, 0, 'glint', 'Merrow Glint', 'Green light on grey water.'],
    [1, 1, 'cache', 'Tide Cache', 'Sealed against the tide. The tide lost.'],
    [1, 2, 'lens', 'Dead Lens', 'A survey lens, fogged on the inside.'],
    [1, 3, 'spark', 'Merrow Spark', 'A spark that jumped between dead beacons.'],
    [2, 0, 'cache', 'Brinegate Cache', 'Salt-crusted, heavy, honest.'],
    [2, 1, 'relic', 'Gate Relic', 'Brass that still remembers being a map.'],
    [2, 2, 'glint', 'Ring Glint', 'Light caught in the giant\u2019s rings.'],
    [2, 3, 'choir', 'Salt Choir', 'Five bells that only ring together.'],
    [3, 0, 'glint', 'Velvet Glint', 'Cold light on crystal fields.'],
    [3, 1, 'shard', 'Frost Shard', 'Shipyard glass, fog-frosted.'],
    [3, 2, 'cache', 'Velvet Cache', 'Buried where the ice is thinnest.'],
    [3, 3, 'mote', 'Crystal Mote', 'A mote that sings, very quietly.'],
    [4, 0, 'glint', 'Spire Glint', 'Light off the spire\u2019s flank.'],
    [4, 1, 'relic', 'Spire Relic', 'Old brass, bolted by a steady hand.'],
    [4, 2, 'chart', 'Torn Chart', 'Half a chart is still a chart.'],
    [4, 3, 'spark', 'Spire Spark', 'It climbed the spire to get here.'],
    [5, 0, 'cache', 'Deep Cache', 'Deep water, deep fog, deep pay.'],
    [5, 1, 'glint', 'Tide Glint', 'Green on black water.'],
    [5, 2, 'coffer', 'Drowned Coffer', 'Weighs like regret. Opens like a promise.'],
    [5, 3, 'mote', 'Deep Mote', 'It rose from the trench to be found.'],
    [6, 0, 'relic', 'Verge Relic', 'The verge keeps its relics close.'],
    [6, 1, 'wonder', 'Sable Wonder', 'The fog parts for this one.'],
    [6, 2, 'glint', 'Verge Glint', 'Last light before the dark.'],
    [6, 3, 'anchor', 'Verge Anchor', 'Heavy enough to hold a run steady.'],
    [7, 0, 'wonder', 'Hollow Star', 'A dead star, hollowed out, full of charts.'],
    [7, 1, 'relic', 'Star Relic', 'It still points at a burned-down home port.'],
    [7, 2, 'glint', 'Hollow Glint', 'Light from inside the dead star.'],
    [7, 3, 'eye', 'Patient Eye', 'A storm that has watched the same spot for nine hundred years.'],
    [8, 0, 'relic', 'Caldera Relic', 'Brass, bone and a prayer.'],
    [8, 1, 'wonder', 'Pyre Wonder', 'The cracks glow; so do the finds.'],
    [8, 2, 'cache', 'Magma Cache', 'Warm to the touch. Worth the burn.'],
    [8, 3, 'glint', 'Ember Glint', 'An ember that refused to go out.'],
    [9, 0, 'glint', 'Tideglass Glint', 'Glass light, frozen mid-swell.'],
    [9, 1, 'shard', 'Glass Shard', 'Edge still sharp after all these sols.'],
    [9, 2, 'cache', 'Glass Cache', 'Sealed in glass. The glass kept its word.'],
    [9, 3, 'spark', 'Tideglass Spark', 'It refracts into seven colours at once.'],
    [10, 0, 'cache', 'Ember Cache', 'Ember rain, slow and warm.'],
    [10, 1, 'glint', 'Ember Glint', 'Small fire, big promise.'],
    [10, 2, 'lens', 'Iron Lens', 'Fogged on the inside. The fog got in.'],
    [10, 3, 'relic', 'Ember Relic', 'It smells of iron and old rain.'],
    [11, 0, 'glint', 'Pale Glint', 'Pale ice, long reach.'],
    [11, 1, 'cache', 'Pale Cache', 'Resting between gambles, under pale ice.'],
    [11, 2, 'shard', 'Pale Shard', 'Cold enough to keep a secret.'],
    [11, 3, 'mote', 'Pale Mote', 'It drifts like it has somewhere to be.'],
    [12, 0, 'relic', 'Lantern Relic', 'One lamp, no keeper, still lit.'],
    [12, 1, 'glint', 'Widow Glint', 'Light from a lamp nobody tends.'],
    [12, 2, 'chart', 'Widow Chart', 'The good half of a dead runner\u2019s map.'],
    [12, 3, 'spark', 'Widow Spark', 'It waited a hundred sols to be seen.'],
    [13, 0, 'cache', 'Cinder Cache', 'Cinder flats where the fog comes low.'],
    [13, 1, 'glint', 'Cinder Glint', 'Grey light, honest pay.'],
    [13, 2, 'coffer', 'Cinder Coffer', 'Heavy, salt-stained, full.'],
    [13, 3, 'mote', 'Cinder Mote', 'It rose out of the ash like a question.'],
    [14, 0, 'glint', 'Grey Glint', 'A storm that never leaves.'],
    [14, 1, 'relic', 'Storm Relic', 'Bolted together by hand, in a gale.'],
    [14, 2, 'cache', 'Grey Cache', 'Buried under a century of grey rain.'],
    [14, 3, 'spark', 'Grey Spark', 'It flickers in time with the storm.'],
    [15, 0, 'relic', 'Lumen Relic', 'Light lives down here, not up.'],
    [15, 1, 'wonder', 'Lumen Wonder', 'The deep pays double. So does this.'],
    [15, 2, 'glint', 'Lumen Glint', 'Green light from the trench floor.'],
    [15, 3, 'cache', 'Lumen Cache', 'Sealed against pressure. Kept its word.'],
    [16, 0, 'wonder', 'First Light', 'The first light the shoal ever kept.'],
    [16, 1, 'eye', 'Patient Eye', 'Nine hundred years of watching. Worth it.'],
    [16, 2, 'relic', 'Eye Relic', 'It saw everything and kept the best.'],
    [16, 3, 'glint', 'Eye Glint', 'A blink, nine hundred years late.'],
    [17, 0, 'cache', 'Kelp Cache', 'Hidden where the kelp is tallest.'],
    [17, 1, 'glint', 'Kelp Glint', 'Starlight through kelp forests.'],
    [17, 2, 'coffer', 'Kelp Coffer', 'Swaying, heavy, patient.'],
    [17, 3, 'mote', 'Kelp Mote', 'It rides the current like it owns it.'],
    [18, 0, 'glint', 'Rust Glint', 'Rust-red water, sweet charts.'],
    [18, 1, 'cache', 'Rust Cache', 'Sweet charts under rust water.'],
    [18, 2, 'bell', 'Rust Bell', 'It rings low, like a full hold.'],
    [18, 3, 'spark', 'Rust Spark', 'It tastes of iron and luck.'],
    [19, 0, 'relic', 'Veil Relic', 'Mourning in ultraviolet.'],
    [19, 1, 'wonder', 'Veil Wonder', 'The veil lifts for no one twice.'],
    [19, 2, 'glint', 'Veil Glint', 'Pale light through a mourning veil.'],
    [19, 3, 'chart', 'Veil Chart', 'Written in a hand nobody speaks now.'],
    [20, 0, 'glint', 'Glass Glint', 'Glass cliffs that ring like bells.'],
    [20, 1, 'cache', 'Glass Cache', 'Sealed where the cliffs sing.'],
    [20, 2, 'shard', 'Bell Shard', 'A piece of a cliff that learned to ring.'],
    [20, 3, 'spark', 'Glass Spark', 'It chimes when the fog moves.'],
    [21, 0, 'glint', 'Blue Glint', 'Blue hour, all day, every day.'],
    [21, 1, 'cache', 'Blue Cache', 'The light never decides. The pay does.'],
    [21, 2, 'lens', 'Blue Lens', 'It sees in blue what others miss.'],
    [21, 3, 'mote', 'Blue Mote', 'It hangs in blue hour like a held breath.'],
    [22, 0, 'relic', 'Threnody Relic', 'The shoal sings low and out of tune.'],
    [22, 1, 'wonder', 'Threnody Wonder', 'The song stops for this one.'],
    [22, 2, 'glint', 'Threnody Glint', 'A note held too long, turned to light.'],
    [22, 3, 'anchor', 'Threnody Anchor', 'It holds the song — and the run — steady.'],
    [23, 0, 'glint', 'Candle Glint', 'The last candle before the Long Dark.'],
    [23, 1, 'cache', 'Candle Cache', 'Burn bright, bank fast.'],
    [23, 2, 'astrolabe', 'Candle Astrolabe', 'It points home, wherever home went.'],
    [23, 3, 'wonder', 'Last Wonder', 'The last wonder. Make it count.']
  ];

  function hash01(a, b) {
    var h = (a * 374761393 + b * 668265263) ^ 0x5bf03635;
    h = (h ^ (h >> 13)) * 1274126177;
    h = (h ^ (h >> 16)) >>> 0;
    return h / 4294967295;
  }

  function buildSite(row, index, systems) {
    var sysIndex = row[0];
    var system = systems[sysIndex] || systems[0];
    var kind = BOB.FindKinds.getById(row[2]);
    var spread = 210 + hash01(sysIndex, 7) * 90;
    var angle = hash01(sysIndex, row[1] * 3 + 1) * Math.PI * 2;
    var ring = 0.45 + hash01(row[1], sysIndex) * 0.55;
    return {
      id: 'site-' + String(index + 1).padStart(3, '0'),
      index: index,
      systemId: system.id,
      systemName: system.name,
      slotIndex: row[1],
      name: row[3],
      kindId: kind.id,
      kindName: kind.name,
      tier: kind.tier,
      baseValue: kind.baseValue,
      color: kind.color,
      shape: kind.shape,
      note: row[4],
      x: system.mapX + Math.cos(angle) * spread * ring,
      y: system.mapY + Math.sin(angle) * spread * ring,
      revealed: false,
      harvested: false,
      pulsePhase: hash01(sysIndex, row[1]) * Math.PI * 2,
      harvestedAtSol: 0,
      harvestedValue: 0
    };
  }

  function createRunSites(systems, maybeRng) {
    var list = systems && systems.length ? systems : BOB.SystemsCatalog.createRunSystems();
    return SITE_ROWS.map(function (row, index) { return buildSite(row, index, list); });
  }

  function siteRows() {
    return SITE_ROWS.map(function (row) { return row.slice(); });
  }

  BOB.register('SitesCatalog', {
    createRunSites: createRunSites,
    siteRows: siteRows,
    SITE_COUNT: SITE_ROWS.length
  });
})(window.BOB);
