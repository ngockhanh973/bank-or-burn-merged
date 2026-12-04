(function (BOB) {
  'use strict';

  var TIERS = [
    {
      tier: 1,
      name: 'CLEAR SHOAL',
      shortName: 'T1',
      findMult: 1.0,
      driftForce: 4,
      sightRadius: 680,
      cloudAlpha: 0.16,
      wallSpeed: 0.0022,
      mapColor: '#58C4B8',
      tintRgb: '42, 138, 136'
    },
    {
      tier: 2,
      name: 'MIST DRIFT',
      shortName: 'T2',
      findMult: 1.25,
      driftForce: 14,
      sightRadius: 590,
      cloudAlpha: 0.24,
      wallSpeed: 0.0036,
      mapColor: '#48A9A6',
      tintRgb: '30, 114, 116'
    },
    {
      tier: 3,
      name: 'TEAL SHROUD',
      shortName: 'T3',
      findMult: 1.5,
      driftForce: 28,
      sightRadius: 500,
      cloudAlpha: 0.34,
      wallSpeed: 0.0052,
      mapColor: '#F5B942',
      tintRgb: '22, 92, 96'
    },
    {
      tier: 4,
      name: 'CORAL SQUALL',
      shortName: 'T4',
      findMult: 1.75,
      driftForce: 46,
      sightRadius: 420,
      cloudAlpha: 0.44,
      wallSpeed: 0.0072,
      mapColor: '#F28241',
      tintRgb: '18, 72, 78'
    },
    {
      tier: 5,
      name: 'ABYSSAL FRONT',
      shortName: 'T5',
      findMult: 2.0,
      driftForce: 68,
      sightRadius: 350,
      cloudAlpha: 0.56,
      wallSpeed: 0.0095,
      mapColor: '#E4572E',
      tintRgb: '15, 56, 62'
    }
  ];

  function getTier(tierNum) {
    var idx = BOB.Math2D.clamp((tierNum || 1) - 1, 0, TIERS.length - 1);
    return TIERS[idx];
  }

  function listTiers() {
    return TIERS;
  }

  BOB.register('FogTiers', {
    getTier: getTier,
    listTiers: listTiers
  });
})(window.BOB);
