// systemsCatalog.js — the 24 systems of the Fog-Shoal Nebula.
// Positions are hand-placed on the world disc (radius about 1,180), not
// random: the star chart must read as a real constellation, and the fog
// tiers must deepen steadily from the Saltspire home beacon outward to the
// rim. Fog tier sets both the find multiplier and the drift that tries to
// kill you: tier 5 pays double and wants you dead twice as fast.
//   def: id, name, mapX, mapY, baseFogTier, archetype, primary, accent,
//        radius, beaconId (or null), desc.
(function registerSystemsCatalog(BOB) {
  var FOG_MULT = [1, 1.25, 1.5, 1.75, 2];

  var SYSTEM_DEFS = [
    { id: 'sys-01', name: 'Saltspire Haven', mapX: -90, mapY: 60, baseFogTier: 1, archetype: 'ocean', primary: '#4EA8A2', accent: '#F2E8D5', radius: 150, beaconId: 'saltspire', desc: 'Home beacon. The last lamp that never goes out.' },
    { id: 'sys-02', name: 'Merrow', mapX: 190, mapY: -140, baseFogTier: 2, archetype: 'tide', primary: '#287778', accent: '#7FE08A', radius: 132, beaconId: null, desc: 'A tide world. Fog tier 3 reaches it on sol 3 — bank before then.' },
    { id: 'sys-03', name: 'Brinegate', mapX: 420, mapY: 120, baseFogTier: 4, archetype: 'ringed', primary: '#C9A86A', accent: '#F5B942', radius: 210, beaconId: 'brinegate', desc: 'Ringed giant, fog tier 4. The beacon sits clear of the disc.' },
    { id: 'sys-04', name: 'Velvetfall', mapX: -330, mapY: -210, baseFogTier: 2, archetype: 'ice', primary: '#9FD8E8', accent: '#F2E8D5', radius: 128, beaconId: 'velvetfall', desc: 'Ice orb, crystal fields. Quiet water, loud fog.' },
    { id: 'sys-05', name: 'Driftspire', mapX: -560, mapY: 180, baseFogTier: 3, archetype: 'spire', primary: '#8A7FB8', accent: '#FFE49E', radius: 140, beaconId: 'driftspire', desc: 'A spire that grew out of a dead star\u2019s patience.' },
    { id: 'sys-06', name: 'Tidedeep', mapX: 60, mapY: 380, baseFogTier: 3, archetype: 'ocean', primary: '#175456', accent: '#4EA8A2', radius: 146, beaconId: 'tidedeep', desc: 'Deep water, deep fog. The charts here are worth the swim.' },
    { id: 'sys-07', name: 'Sablelight Verge', mapX: 700, mapY: -260, baseFogTier: 5, archetype: 'deadmoon', primary: '#6B5B4A', accent: '#FF7B54', radius: 150, beaconId: 'sablelight', desc: 'The verge. Fog tier 5, double pay, last beacon before the dark.' },
    { id: 'sys-08', name: 'Hollow Star', mapX: -720, mapY: -330, baseFogTier: 4, archetype: 'deadstar', primary: '#3A3F52', accent: '#F5B942', radius: 170, beaconId: null, desc: 'A dead star, hollowed out, full of charts.' },
    { id: 'sys-09', name: 'Pyre Caldera', mapX: 520, mapY: 430, baseFogTier: 5, archetype: 'lava', primary: '#E4572E', accent: '#FFB347', radius: 158, beaconId: null, desc: 'Volcanic magma world. The cracks glow; so do the finds.' },
    { id: 'sys-10', name: 'Tideglass', mapX: -160, mapY: -420, baseFogTier: 2, archetype: 'crystal', primary: '#7FD4C1', accent: '#F2E8D5', radius: 124, beaconId: null, desc: 'Glass tides, frozen mid-swell. Beautiful. Bankable.' },
    { id: 'sys-11', name: 'Emberfall', mapX: 330, mapY: -430, baseFogTier: 3, archetype: 'lava', primary: '#C14B2A', accent: '#F5B942', radius: 138, beaconId: null, desc: 'Ember rain, slow and warm. The fog here smells of iron.' },
    { id: 'sys-12', name: 'Pale Reach', mapX: -430, mapY: 430, baseFogTier: 3, archetype: 'ice', primary: '#B8D8E8', accent: '#FFE49E', radius: 130, beaconId: null, desc: 'Pale ice, long reach. Runners rest here between gambles.' },
    { id: 'sys-13', name: 'Widow\u2019s Lantern', mapX: 850, mapY: 60, baseFogTier: 4, archetype: 'spire', primary: '#A89BC0', accent: '#F5B942', radius: 142, beaconId: null, desc: 'One lamp, no keeper, still lit. Nobody knows why.' },
    { id: 'sys-14', name: 'Cinder Shoal', mapX: -880, mapY: 60, baseFogTier: 4, archetype: 'deadmoon', primary: '#5A4A3A', accent: '#E4572E', radius: 148, beaconId: null, desc: 'Cinder flats where the fog comes in low and fast.' },
    { id: 'sys-15', name: 'Graymarrow', mapX: 120, mapY: -620, baseFogTier: 3, archetype: 'storm', primary: '#6E7F8A', accent: '#B8D8E8', radius: 136, beaconId: null, desc: 'A storm that never leaves, circling the same grey sea.' },
    { id: 'sys-16', name: 'Lumen Deep', mapX: -260, mapY: 620, baseFogTier: 4, archetype: 'ocean', primary: '#1E5A6E', accent: '#7FE08A', radius: 152, beaconId: null, desc: 'Light lives down here, not up. The deep pays double.' },
    { id: 'sys-17', name: 'The Patient Eye', mapX: 980, mapY: -480, baseFogTier: 5, archetype: 'storm', primary: '#7A6A9A', accent: '#FF7B54', radius: 164, beaconId: null, desc: 'A storm that has watched the same spot for nine hundred years.' },
    { id: 'sys-18', name: 'Kelpstar', mapX: -1020, mapY: -180, baseFogTier: 4, archetype: 'tide', primary: '#3E7A5A', accent: '#7FE08A', radius: 134, beaconId: null, desc: 'Kelp forests tall as cities, swaying in starlight.' },
    { id: 'sys-19', name: 'Rustwater', mapX: 240, mapY: 640, baseFogTier: 3, archetype: 'ocean', primary: '#8A5A3A', accent: '#F5B942', radius: 140, beaconId: null, desc: 'Rust-red water, sweet charts. The fog drinks here.' },
    { id: 'sys-20', name: 'Mourning Veil', mapX: -620, mapY: -620, baseFogTier: 5, archetype: 'deadstar', primary: '#2E3444', accent: '#B8D8E8', radius: 160, beaconId: null, desc: 'A veil of a star, mourning in ultraviolet.' },
    { id: 'sys-21', name: 'Gallowglass', mapX: 640, mapY: 640, baseFogTier: 4, archetype: 'crystal', primary: '#8FB8C8', accent: '#F2E8D5', radius: 138, beaconId: null, desc: 'Glass cliffs that ring like bells when the fog moves.' },
    { id: 'sys-22', name: 'Bluehour', mapX: -80, mapY: -830, baseFogTier: 4, archetype: 'ice', primary: '#5A7FA8', accent: '#FFE49E', radius: 132, beaconId: null, desc: 'Blue hour, all day, every day. The light never decides.' },
    { id: 'sys-23', name: 'Threnody', mapX: 1080, mapY: 240, baseFogTier: 5, archetype: 'deadmoon', primary: '#4A4038', accent: '#E4572E', radius: 146, beaconId: null, desc: 'The shoal sings here, low and out of tune.' },
    { id: 'sys-24', name: 'Last Candle', mapX: -1080, mapY: 380, baseFogTier: 5, archetype: 'spire', primary: '#C8A85A', accent: '#FFE49E', radius: 144, beaconId: null, desc: 'The last candle before the Long Dark. Burn bright, bank fast.' }
  ];

  function fogMultForTier(tier) {
    var t = Math.max(1, Math.min(5, tier | 0));
    return FOG_MULT[t - 1];
  }

  function outerDepthFor(def) {
    var d = Math.sqrt(def.mapX * def.mapX + def.mapY * def.mapY) / 1180;
    return Math.max(0, Math.min(1, d));
  }

  function buildSystem(def, index) {
    return {
      id: def.id,
      index: index,
      name: def.name,
      mapX: def.mapX,
      mapY: def.mapY,
      baseFogTier: def.baseFogTier,
      currentFogTier: def.baseFogTier,
      fogMult: fogMultForTier(def.baseFogTier),
      outerDepth: outerDepthFor(def),
      beaconId: def.beaconId || null,
      archetype: def.archetype,
      primaryColor: def.primary,
      accentColor: def.accent,
      radius: def.radius,
      desc: def.desc,
      seedOffset: index * 137 + 11
    };
  }

  function createRunSystems() {
    return SYSTEM_DEFS.map(function (def, index) { return buildSystem(def, index); });
  }

  function listDefs() {
    return SYSTEM_DEFS.map(function (def) {
      return {
        id: def.id, name: def.name, mapX: def.mapX, mapY: def.mapY,
        baseFogTier: def.baseFogTier, archetype: def.archetype,
        primary: def.primary, accent: def.accent, radius: def.radius,
        beaconId: def.beaconId || null, desc: def.desc
      };
    });
  }

  function getDefById(id) {
    for (var i = 0; i < SYSTEM_DEFS.length; i++) {
      if (SYSTEM_DEFS[i].id === id) return SYSTEM_DEFS[i];
    }
    return SYSTEM_DEFS[0];
  }

  BOB.register('SystemsCatalog', {
    createRunSystems: createRunSystems,
    listDefs: listDefs,
    getDefById: getDefById,
    fogMultForTier: fogMultForTier,
    SYSTEM_COUNT: SYSTEM_DEFS.length
  });
})(window.BOB);
