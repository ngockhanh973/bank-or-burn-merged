// refitCatalog.js — the 12 refits: four lines, three tiers each.
// A refit is a permanent upgrade bought at a beacon with banked charts,
// prices 60 / 150 / 300. Each line changes one number the player can feel:
// ENGINE burns less oil per thrust, TANK carries more oil, SCANNER sees
// further, HULL shrugs off the fog drift. Names and effects are the
// audited refit bay (951c6e8f, shot 2): Brass/Twin/Lantern, Saddle/
// Pressurized/Deep, Fresnel/Brass/Shoal, Keel/Baffle/Stormcast. A tier
// requires the tier below it — no skipping to tier 3 on the first dock.
//   row: [id, line, tier, name, price, effectKey, effectValue, desc]
(function registerRefitCatalog(BOB) {
  var REFIT_ROWS = [
    ['engine-1', 'engine', 1, 'Brass', 60, 'oilMult', 0.85, 'Thrust oil -15%. The lantern sips, not gulps.'],
    ['engine-2', 'engine', 2, 'Twin', 150, 'oilMult', 0.7, 'Thrust oil -30%. Two lamps, one hunger.'],
    ['engine-3', 'engine', 3, 'Lantern', 300, 'oilMult', 0.5, 'Thrust oil -50%. The best engine in the shoal.'],
    ['tank-1', 'tank', 1, 'Saddle', 60, 'oilCap', 20, 'Max oil +20. More thrust between beacons.'],
    ['tank-2', 'tank', 2, 'Pressurized', 150, 'oilCap', 40, 'Max oil +40. The long routes open up.'],
    ['tank-3', 'tank', 3, 'Deep', 300, 'oilCap', 60, 'Max oil +60. Fly the rim and come back.'],
    ['scanner-1', 'scanner', 1, 'Fresnel', 60, 'scanRadius', 1.25, 'Scan radius +25%. See the sites before they see you.'],
    ['scanner-2', 'scanner', 2, 'Brass', 150, 'scanRadius', 1.5, 'Scan radius +50%. The fog hides less.'],
    ['scanner-3', 'scanner', 3, 'Shoal', 300, 'scanRadius', 2.0, 'Scan radius +100%. Nothing in the system stays hidden.'],
    ['hull-1', 'hull', 1, 'Keel', 60, 'driftMult', 0.8, 'Fog drift -20%. The hull holds its line.'],
    ['hull-2', 'hull', 2, 'Baffle', 150, 'driftMult', 0.6, 'Fog drift -40%. The fog pushes; the hull pushes back.'],
    ['hull-3', 'hull', 3, 'Stormcast', 300, 'driftMult', 0.4, 'Fog drift -60%. The deep cannot move you.']
  ];

  var LINE_LABELS = {
    engine: 'ENGINE — burn less oil per thrust',
    tank: 'TANK — carry more oil',
    scanner: 'SCANNER — see further',
    hull: 'HULL — shrug off the fog drift'
  };

  function buildRefit(row) {
    return {
      id: row[0],
      line: row[1],
      tier: row[2],
      name: row[3],
      price: row[4],
      cost: row[4],
      effectKey: row[5],
      effectValue: row[6],
      effect: { key: row[5], value: row[6] },
      desc: row[7],
      lineLabel: LINE_LABELS[row[1]] || row[1]
    };
  }

  var REFITS = REFIT_ROWS.map(buildRefit);
  var BY_ID = {};
  REFITS.forEach(function (refit) { BY_ID[refit.id] = refit; });

  function listAll() {
    return REFITS.slice();
  }

  function getById(id) {
    return BY_ID[id] || null;
  }

  function listByLine(line) {
    var out = [];
    for (var i = 0; i < REFITS.length; i++) {
      if (REFITS[i].line === line) out.push(REFITS[i]);
    }
    return out;
  }

  function priceFor(id) {
    var refit = BY_ID[id];
    return refit ? refit.price : 0;
  }

  function nextForLine(line, installedIds) {
    var owned = {};
    (installedIds || []).forEach(function (id) { owned[id] = true; });
    var lineList = listByLine(line);
    for (var i = 0; i < lineList.length; i++) {
      if (!owned[lineList[i].id]) return lineList[i];
    }
    return null;
  }

  BOB.register('RefitCatalog', {
    listAll: listAll,
    getById: getById,
    listByLine: listByLine,
    priceFor: priceFor,
    nextForLine: nextForLine,
    LINE_LABELS: LINE_LABELS,
    REFIT_COUNT: REFITS.length,
    PRICES: [60, 150, 300]
  });
})(window.BOB);
