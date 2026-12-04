(function (BOB) {
  'use strict';

  var ARCHETYPES = {
    ringed_giant: {
      id: 'ringed_giant',
      title: 'Ringed Gas Giant',
      hasRings: true,
      ringTilt: -0.26,
      bandCount: 11,
      atmoColor: 'rgba(245, 206, 128, 0.55)'
    },
    lava_world: {
      id: 'lava_world',
      title: 'Volcanic Magma World',
      hasRings: false,
      cracks: 16,
      atmoColor: 'rgba(255, 118, 66, 0.52)'
    },
    ocean_world: {
      id: 'ocean_world',
      title: 'Pelagic Ocean World',
      hasRings: false,
      waveCount: 18,
      atmoColor: 'rgba(116, 232, 224, 0.56)'
    },
    ice_orb: {
      id: 'ice_orb',
      title: 'Crystalline Ice Orb',
      hasRings: false,
      facets: 14,
      atmoColor: 'rgba(195, 244, 255, 0.62)'
    },
    dead_moon: {
      id: 'dead_moon',
      title: 'Cratered Dead Moon',
      hasRings: false,
      craters: 13,
      atmoColor: 'rgba(235, 224, 194, 0.36)'
    }
  };

  function getArchetype(id) {
    return ARCHETYPES[id] || ARCHETYPES.ocean_world;
  }

  BOB.register('WorldArchetypes', {
    getArchetype: getArchetype
  });
})(window.BOB);
