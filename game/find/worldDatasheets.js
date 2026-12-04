(function (BOB) {
  'use strict';

  var ARCHETYPE_LABELS = {
    ringed_giant: 'Ringed Gas Giant',
    lava_world: 'Volcanic Magma World',
    ocean_world: 'Pelagic Ocean World',
    ice_orb: 'Crystalline Ice Orb',
    dead_moon: 'Cratered Dead Moon'
  };

  function getDatasheet(state, systemId) {
    var sys = BOB.GameState.getSystemById(state, systemId);
    var openSites = BOB.SiteState.countOpenInSystem(state, sys.id);
    var beacon = sys.beaconId ? BOB.BeaconState.getBeaconById(state, sys.beaconId) : null;
    var tierCfg = BOB.FogTiers.getTier(sys.currentFogTier);

    return {
      id: sys.id,
      name: sys.name,
      worldClass: ARCHETYPE_LABELS[sys.archetype] || 'Charted World',
      fogTier: sys.currentFogTier,
      fogName: tierCfg.name,
      fogMult: tierCfg.findMult,
      openSites: openSites,
      totalSites: 4,
      beaconName: beacon ? beacon.name : 'None',
      beaconStatus: beacon ? beacon.status : 'none',
      desc: sys.desc
    };
  }

  BOB.register('WorldDatasheets', {
    getDatasheet: getDatasheet,
    ARCHETYPE_LABELS: ARCHETYPE_LABELS
  });
})(window.BOB);
