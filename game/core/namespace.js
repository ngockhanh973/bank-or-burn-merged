(function (global) {
  'use strict';

  var BOB = (global.BOB = global.BOB || {});

  BOB.META = {
    name: 'BANK OR BURN',
    fullTitle: 'BANK OR BURN — burn charts to fly, chain finds x8, bank 1,000 or lose it all: 24 systems · 96 sites · 60 feats',
    oneRule: 'BURN CHARTS TO FLY · CHAIN FINDS TO MULTIPLY · BANK OR LOSE IT ALL',
    shipName: 'LV "PALE LANTERN"',
    version: '1.0.0',
    counts: {
      systems: 24,
      sites: 96,
      feats: 60,
      findKinds: 18,
      refits: 12,
      fogTiers: 5,
      beacons: 6,
      sols: 6,
      chainMax: 8,
      targetBanked: 1000,
      oilMax: 100
    }
  };

  BOB._modules = BOB._modules || Object.create(null);

  BOB.register = function (name, api) {
    if (!name) {
      throw new Error('BOB.register requires a module name');
    }
    BOB._modules[name] = api;
    BOB[name] = api;
    return api;
  };

  BOB.get = function (name) {
    if (!BOB._modules[name]) {
      throw new Error('Missing BOB module: ' + name);
    }
    return BOB._modules[name];
  };

  BOB.listModules = function () {
    return Object.keys(BOB._modules);
  };

  BOB.assertModules = function (names) {
    var missing = [];
    for (var i = 0; i < names.length; i++) {
      if (!BOB._modules[names[i]]) {
        missing.push(names[i]);
      }
    }
    if (missing.length > 0) {
      throw new Error('Unregistered BOB modules: ' + missing.join(', '));
    }
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
