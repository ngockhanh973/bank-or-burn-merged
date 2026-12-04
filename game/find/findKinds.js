(function (BOB) {
  'use strict';

  // Exactly 18 Find Kinds across 4 value tiers:
  // Glint (base 10) x5, Cache (base 25) x5, Relic (base 60) x5, Wonder (base 120) x3
  var FIND_KINDS = [
    // Tier 1: Glint (base 10)
    { id: 'fk-01', name: 'Shoal Glint', tier: 'Glint', base: 10, color: '#5BE8A5', shape: 'diamond', note: 'Refracted beacon shard adrift in shallow mist.' },
    { id: 'fk-02', name: 'Salt Prism', tier: 'Glint', base: 10, color: '#70F0B8', shape: 'diamond', note: 'Crystallized brine lens catching lantern light.' },
    { id: 'fk-03', name: 'Drift Marker', tier: 'Glint', base: 10, color: '#4FD6A0', shape: 'chevron', note: 'Old chart-runner buoy still pinging coordinates.' },
    { id: 'fk-04', name: 'Tide Glass', tier: 'Glint', base: 10, color: '#6BF2C9', shape: 'diamond', note: 'Fused orbital silica with clear bearing etchings.' },
    { id: 'fk-05', name: 'Wisp Buoy', tier: 'Glint', base: 10, color: '#83F7BA', shape: 'chevron', note: 'Low-power lantern float marking a calm eddy.' },

    // Tier 2: Cache (base 25)
    { id: 'fk-06', name: 'Brinegate Cache', tier: 'Cache', base: 25, color: '#8AF5A8', shape: 'hex', note: 'Sealed brass canister of laminated star charts.' },
    { id: 'fk-07', name: 'Runner Satchel', tier: 'Cache', base: 25, color: '#A0F788', shape: 'hex', note: 'Jettisoned survey pack from a lost cutter.' },
    { id: 'fk-08', name: 'Sextant Crate', tier: 'Cache', base: 25, color: '#C6F27E', shape: 'hex', note: 'Calibrated brass optics and fog depth tables.' },
    { id: 'fk-09', name: 'Oil-Sealed Folio', tier: 'Cache', base: 25, color: '#D7EC7A', shape: 'crate', note: 'Watertight chart folio rescued before squall rise.' },
    { id: 'fk-10', name: 'Signal Cask', tier: 'Cache', base: 25, color: '#BCEE8A', shape: 'crate', note: 'Beacon keeper dispatch drum packed with bearings.' },

    // Tier 3: Relic (base 60)
    { id: 'fk-11', name: 'Brass Astrolabe', tier: 'Relic', base: 60, color: '#F5B942', shape: 'ring', note: 'Pre-fog gimballed star map still tracking true north.' },
    { id: 'fk-12', name: 'Hollow Star Lens', tier: 'Relic', base: 60, color: '#FFC95C', shape: 'ring', note: 'Focusing optic forged from a dead star corona.' },
    { id: 'fk-13', name: 'Clockwork Orrery', tier: 'Relic', base: 60, color: '#FFB84D', shape: 'star', note: 'Gilded 24-system gear model predicting fog tides.' },
    { id: 'fk-14', name: 'Sovereign Logbook', tier: 'Relic', base: 60, color: '#F5A638', shape: 'ring', note: 'Complete ledger of the first Chartmaster expedition.' },
    { id: 'fk-15', name: 'Beacon Heart Core', tier: 'Relic', base: 60, color: '#FFD475', shape: 'star', note: 'Unfaded amber filament from a sunken lighthouse.' },

    // Tier 4: Wonder (base 120)
    { id: 'fk-16', name: 'Hollow Star Crown', tier: 'Wonder', base: 120, color: '#FFE49E', shape: 'crown', note: 'Luminous dead-star ring engraving every fog lane.' },
    { id: 'fk-17', name: 'Chartmaster Atlas', tier: 'Wonder', base: 120, color: '#FFF0BD', shape: 'crown', note: 'Mythic golden folio mapping all 96 sites of the Shoal.' },
    { id: 'fk-18', name: 'First Lantern Shard', tier: 'Wonder', base: 120, color: '#FFCB66', shape: 'crown', note: 'Primordial ember that pierced the original Long Dark.' }
  ];

  function listAll() {
    return FIND_KINDS;
  }

  function getById(id) {
    for (var i = 0; i < FIND_KINDS.length; i++) {
      if (FIND_KINDS[i].id === id) return FIND_KINDS[i];
    }
    return FIND_KINDS[0];
  }

  function getByTier(tier) {
    return FIND_KINDS.filter(function (k) {
      return k.tier === tier;
    });
  }

  BOB.register('FindKinds', {
    listAll: listAll,
    getById: getById,
    getByTier: getByTier
  });
})(window.BOB);
