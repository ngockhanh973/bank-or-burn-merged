(function (BOB) {
  'use strict';

  // Exactly 24 distinct named star systems with unique world archetypes & datasheets
  var SYSTEMS_DEF = [
    { id: 'sys-01', name: 'Saltspire Haven', mapX: 0.12, mapY: 0.52, baseFogTier: 1, outerDepth: 0.05, beaconId: 'bcn-saltspire', archetype: 'ocean_world', primaryColor: '#2B8E99', accentColor: '#F5B942', radius: 98, desc: 'Home shoal waters orbiting an azure archipelago globe.' },
    { id: 'sys-02', name: 'Amberwake', mapX: 0.21, mapY: 0.34, baseFogTier: 1, outerDepth: 0.14, beaconId: null, archetype: 'ringed_giant', primaryColor: '#C88D4B', accentColor: '#F2E8D5', radius: 112, desc: 'Golden-banded gas giant shedding luminous dust lanes.' },
    { id: 'sys-03', name: 'Glasskelp', mapX: 0.23, mapY: 0.69, baseFogTier: 1, outerDepth: 0.16, beaconId: null, archetype: 'ice_orb', primaryColor: '#76C7D4', accentColor: '#D6F5FA', radius: 88, desc: 'Crystalline frost moon etched with turquoise sea trenches.' },
    { id: 'sys-04', name: 'Velvetfall', mapX: 0.31, mapY: 0.22, baseFogTier: 1, outerDepth: 0.24, beaconId: 'bcn-velvetfall', archetype: 'ocean_world', primaryColor: '#1E7088', accentColor: '#7CE4D8', radius: 96, desc: 'Calm indigo sea-world crowned by twin harbor rings.' },
    { id: 'sys-05', name: 'Cinderbar', mapX: 0.32, mapY: 0.49, baseFogTier: 2, outerDepth: 0.28, beaconId: null, archetype: 'lava_world', primaryColor: '#5C2C2A', accentColor: '#F26B3A', radius: 92, desc: 'Basalt forge planet laced with glowing magma canals.' },
    { id: 'sys-06', name: 'Pale Quay', mapX: 0.34, mapY: 0.78, baseFogTier: 2, outerDepth: 0.31, beaconId: null, archetype: 'dead_moon', primaryColor: '#9AA8AD', accentColor: '#E3DEC8', radius: 86, desc: 'Cratered chalk satellite harboring old runner vaults.' },
    { id: 'sys-07', name: 'Brinegate', mapX: 0.43, mapY: 0.35, baseFogTier: 2, outerDepth: 0.38, beaconId: 'bcn-brinegate', archetype: 'ringed_giant', primaryColor: '#3A7C89', accentColor: '#F5C96B', radius: 116, desc: 'Teal-ringed leviathan guarding the customs beacon arch.' },
    { id: 'sys-08', name: 'Merrow', mapX: 0.46, mapY: 0.62, baseFogTier: 2, outerDepth: 0.44, beaconId: null, archetype: 'ocean_world', primaryColor: '#1B6678', accentColor: '#5BE8A5', radius: 98, desc: 'Fog-swept pelagic world — Tier 3 front arrives Sol 3.' },
    { id: 'sys-09', name: 'Lantern Spit', mapX: 0.42, mapY: 0.14, baseFogTier: 2, outerDepth: 0.40, beaconId: null, archetype: 'ice_orb', primaryColor: '#8ED1DD', accentColor: '#F5DF9B', radius: 86, desc: 'Glacier-veined orb catching sun-gold refraction arcs.' },
    { id: 'sys-10', name: 'Hollow Star', mapX: 0.54, mapY: 0.48, baseFogTier: 3, outerDepth: 0.54, beaconId: null, archetype: 'dead_moon', primaryColor: '#76828E', accentColor: '#F5B942', radius: 94, desc: 'Collapsed ember shell — rich in high-chain relics.' },
    { id: 'sys-11', name: 'Silt Crown', mapX: 0.53, mapY: 0.82, baseFogTier: 3, outerDepth: 0.56, beaconId: null, archetype: 'ringed_giant', primaryColor: '#B57B48', accentColor: '#E8B87D', radius: 108, desc: 'Ochre dust-ring giant churning amber storm bands.' },
    { id: 'sys-12', name: 'Vespera Shoal', mapX: 0.56, mapY: 0.22, baseFogTier: 3, outerDepth: 0.58, beaconId: null, archetype: 'lava_world', primaryColor: '#4D232A', accentColor: '#FF7D45', radius: 90, desc: 'Cracked obsidian sphere bleeding warm coral fissures.' },
    { id: 'sys-13', name: 'Driftspire', mapX: 0.65, mapY: 0.36, baseFogTier: 3, outerDepth: 0.66, beaconId: 'bcn-driftspire', archetype: 'ice_orb', primaryColor: '#5DAEC2', accentColor: '#F2E8D5', radius: 92, desc: 'High-orbit crystalline globe moored to Driftspire beacon.' },
    { id: 'sys-14', name: 'Nacre Deep', mapX: 0.64, mapY: 0.67, baseFogTier: 3, outerDepth: 0.68, beaconId: null, archetype: 'ocean_world', primaryColor: '#16556B', accentColor: '#88E8D0', radius: 96, desc: 'Bioluminescent tide-world beneath thick teal banks.' },
    { id: 'sys-15', name: 'Ochre Reef', mapX: 0.68, mapY: 0.14, baseFogTier: 3, outerDepth: 0.72, beaconId: null, archetype: 'dead_moon', primaryColor: '#A88E72', accentColor: '#F5C470', radius: 84, desc: 'Ancient impact basin ringed with salvageable wrecks.' },
    { id: 'sys-16', name: 'Pyre Caldera', mapX: 0.74, mapY: 0.52, baseFogTier: 4, outerDepth: 0.76, beaconId: null, archetype: 'lava_world', primaryColor: '#481E24', accentColor: '#FF5E33', radius: 94, desc: 'Tectonic magma orb glowing like a forge in T4 fog.' },
    { id: 'sys-17', name: 'Beryl Maw', mapX: 0.73, mapY: 0.84, baseFogTier: 4, outerDepth: 0.78, beaconId: null, archetype: 'ringed_giant', primaryColor: '#2A6D73', accentColor: '#8AF2D8', radius: 112, desc: 'Emerald-banded giant pulling strong fog cross-currents.' },
    { id: 'sys-18', name: 'Tidedeep', mapX: 0.81, mapY: 0.28, baseFogTier: 4, outerDepth: 0.84, beaconId: 'bcn-tidedeep', archetype: 'ocean_world', primaryColor: '#124659', accentColor: '#F5B942', radius: 95, desc: 'Deep-rim waterworld under constant coral squall warning.' },
    { id: 'sys-19', name: 'Ashen Spindle', mapX: 0.82, mapY: 0.68, baseFogTier: 4, outerDepth: 0.86, beaconId: null, archetype: 'dead_moon', primaryColor: '#6E7880', accentColor: '#E88B5A', radius: 88, desc: 'Pockmarked iron moon scarred by centuries of fog strikes.' },
    { id: 'sys-20', name: 'Frostveil', mapX: 0.86, mapY: 0.47, baseFogTier: 4, outerDepth: 0.88, beaconId: null, archetype: 'ice_orb', primaryColor: '#69B5CA', accentColor: '#FFE49E', radius: 92, desc: 'Shattered glacier world hiding high-tier Chartmaster relics.' },
    { id: 'sys-21', name: 'Cinder Crown', mapX: 0.89, mapY: 0.16, baseFogTier: 5, outerDepth: 0.94, beaconId: null, archetype: 'lava_world', primaryColor: '#3E1920', accentColor: '#FF6B3D', radius: 96, desc: 'Volcanic verge world burning brightly inside Tier 5 fog.' },
    { id: 'sys-22', name: 'Sablelight Verge', mapX: 0.91, mapY: 0.82, baseFogTier: 5, outerDepth: 0.95, beaconId: 'bcn-sablelight', archetype: 'ringed_giant', primaryColor: '#4D5C78', accentColor: '#FF985A', radius: 114, desc: 'Outermost beacon verge — swallowed by the front on Sol 5.' },
    { id: 'sys-23', name: 'Abyssal Lens', mapX: 0.94, mapY: 0.36, baseFogTier: 5, outerDepth: 0.98, beaconId: null, archetype: 'ice_orb', primaryColor: '#4E94B0', accentColor: '#FF8758', radius: 90, desc: 'Refractive ice sphere holding mythic x2.0 fog wonders.' },
    { id: 'sys-24', name: 'Last Meridian', mapX: 0.95, mapY: 0.60, baseFogTier: 5, outerDepth: 1.00, beaconId: null, archetype: 'dead_moon', primaryColor: '#5D6672', accentColor: '#F5B942', radius: 94, desc: 'Farthest charted rock before the edge of the Long Dark.' }
  ];

  function createRunSystems() {
    var out = [];
    for (var i = 0; i < SYSTEMS_DEF.length; i++) {
      var d = SYSTEMS_DEF[i];
      out.push({
        id: d.id,
        index: i,
        name: d.name,
        mapX: d.mapX,
        mapY: d.mapY,
        baseFogTier: d.baseFogTier,
        currentFogTier: d.baseFogTier,
        fogMult: BOB.CONST.FOG_MULTIPLIERS[d.baseFogTier - 1],
        outerDepth: d.outerDepth,
        beaconId: d.beaconId,
        archetype: d.archetype,
        primaryColor: d.primaryColor,
        accentColor: d.accentColor,
        radius: d.radius,
        desc: d.desc,
        seedOffset: (i + 1) * 137
      });
    }
    return out;
  }

  function listDefs() {
    return SYSTEMS_DEF;
  }

  BOB.register('SystemsCatalog', {
    createRunSystems: createRunSystems,
    listDefs: listDefs
  });
})(window.BOB);
