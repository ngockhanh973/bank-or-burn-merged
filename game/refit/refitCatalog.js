(function (BOB) {
  'use strict';

  // 12 Refits: 4 lines x 3 tiers (priced 60 / 150 / 300 banked charts)
  var REFITS = [
    // ENGINE: thrust oil efficiency +15% / +30% / +50%
    { id: 'eng-1', line: 'engine', lineName: 'ENGINE', tier: 1, price: 60, name: 'Brass Nozzle', effectLabel: 'Thrust oil -15%', value: 0.15 },
    { id: 'eng-2', line: 'engine', lineName: 'ENGINE', tier: 2, price: 150, name: 'Twin Venturi', effectLabel: 'Thrust oil -30%', value: 0.30 },
    { id: 'eng-3', line: 'engine', lineName: 'ENGINE', tier: 3, price: 300, name: 'Lantern Turbine', effectLabel: 'Thrust oil -50%', value: 0.50 },

    // TANK: oil max +20 / +40 / +60
    { id: 'tnk-1', line: 'tank', lineName: 'TANK', tier: 1, price: 60, name: 'Saddle Cask', effectLabel: 'Max oil +20', value: 20 },
    { id: 'tnk-2', line: 'tank', lineName: 'TANK', tier: 2, price: 150, name: 'Pressurized Drum', effectLabel: 'Max oil +40', value: 40 },
    { id: 'tnk-3', line: 'tank', lineName: 'TANK', tier: 3, price: 300, name: 'Deep Reserve Vat', effectLabel: 'Max oil +60', value: 60 },

    // SCANNER: find radius +25% / +50% / +100%
    { id: 'scn-1', line: 'scanner', lineName: 'SCANNER', tier: 1, price: 60, name: 'Fresnel Lens', effectLabel: 'Scan radius +25%', value: 0.25 },
    { id: 'scn-2', line: 'scanner', lineName: 'SCANNER', tier: 2, price: 150, name: 'Brass Astrolabe', effectLabel: 'Scan radius +50%', value: 0.50 },
    { id: 'scn-3', line: 'scanner', lineName: 'SCANNER', tier: 3, price: 300, name: 'Shoal Mirror Array', effectLabel: 'Scan radius +100%', value: 1.00 },

    // HULL: fog drift -20% / -40% / -60%
    { id: 'hul-1', line: 'hull', lineName: 'HULL', tier: 1, price: 60, name: 'Keel Fin', effectLabel: 'Fog drift -20%', value: 0.20 },
    { id: 'hul-2', line: 'hull', lineName: 'HULL', tier: 2, price: 150, name: 'Baffle Ribs', effectLabel: 'Fog drift -40%', value: 0.40 },
    { id: 'hul-3', line: 'hull', lineName: 'HULL', tier: 3, price: 300, name: 'Stormcut Prow', effectLabel: 'Fog drift -60%', value: 0.60 }
  ];

  var LINES = ['engine', 'tank', 'scanner', 'hull'];

  function listAll() {
    return REFITS;
  }

  function listLines() {
    return LINES;
  }

  function getById(id) {
    for (var i = 0; i < REFITS.length; i++) {
      if (REFITS[i].id === id) return REFITS[i];
    }
    return null;
  }

  function getByLineTier(line, tier) {
    for (var i = 0; i < REFITS.length; i++) {
      if (REFITS[i].line === line && REFITS[i].tier === tier) return REFITS[i];
    }
    return null;
  }

  BOB.register('RefitCatalog', {
    listAll: listAll,
    listLines: listLines,
    getById: getById,
    getByLineTier: getByLineTier
  });
})(window.BOB);
