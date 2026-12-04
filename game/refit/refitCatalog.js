// refitCatalog.js — the 12 refits: four lines, three tiers each.
// A refit is a permanent upgrade bought at a beacon with banked charts,
// prices 60 / 150 / 300. Each line changes one number the player can feel:
// ENGINE burns fewer charts per jump, TANK carries more oil, SCANNER sees
// further and pings faster, HULL forgives the fog a little longer. A tier
// requires the tier below it — no skipping to tier 3 on the first dock.
//   row: [id, line, tier, name, price, effectKey, effectValue, desc]
(function registerRefitCatalog(BOB) {
  var REFIT_ROWS = [
    ['engine-1', 'engine', 1, 'Burn Saver', 60, 'burnMult', 0.85, 'Jump burns 15% fewer charts. The map stretches further.'],
    ['engine-2', 'engine', 2, 'Lean Burn', 150, 'burnMult', 0.7, 'Jump burns 30% fewer charts. The lantern sips, not gulps.'],
    ['engine-3', 'engine', 3, 'Lantern Engine', 300, 'burnMult', 0.55, 'Jump burns 45% fewer charts. The best engine in the shoal.'],
    ['tank-1', 'tank', 1, 'Spare Tank', 60, 'oilCap', 25, 'Oil capacity +25. More thrust between beacons.'],
    ['tank-2', 'tank', 2, 'Deep Tank', 150, 'oilCap', 50, 'Oil capacity +50. The long routes open up.'],
    ['tank-3', 'tank', 3, 'Lantern Tank', 300, 'oilCap', 100, 'Oil capacity +100. Fly the rim and come back.'],
    ['scanner-1', 'scanner', 1, 'Wide Eye', 60, 'scanRadius', 1.15, 'Scan radius +15%. See the sites before they see you.'],
    ['scanner-2', 'scanner', 2, 'Far Eye', 150, 'scanRadius', 1.3, 'Scan radius +30%. The fog hides less.'],
    ['scanner-3', 'scanner', 3, 'Lantern Eye', 300, 'scanRadius', 1.5, 'Scan radius +50%. Nothing in the system stays hidden.'],
    ['hull-1', 'hull', 1, 'Fog Plate', 60, 'strandGrace', 1, 'Strand grace +1s. One more second to save the hold.'],
    ['hull-2', 'hull', 2, 'Storm Plate', 150, 'strandGrace', 2, 'Strand grace +2s. The fog waits a little longer.'],
    ['hull-3', 'hull', 3, 'Lantern Hull', 300, 'strandGrace', 3, 'Strand grace +3s. The hull holds when everything else gives.']
  ];

  var LINE_LABELS = {
    engine: 'ENGINE — burn less per jump',
    tank: 'TANK — carry more oil',
    scanner: 'SCANNER — see further',
    hull: 'HULL — survive the fog longer'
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
