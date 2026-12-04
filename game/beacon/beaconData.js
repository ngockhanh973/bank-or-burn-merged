// beaconData.js — the six beacons of the Fog-Shoal Nebula.
// A beacon is the only safe ground in the game: dock (F) to bank the hold,
// buy oil, buy refits, read the forecast. The fog eats them from the
// outside in, one tier per sol: the outermost beacon is doomed on sol 5, and
// a doomed beacon cannot be docked again. The home beacon never dies — the
// run ends at the Long Dark, not at a dead lamp.
//   def: id, name, systemId, doomSol (0 = never), isHome, style, color, lore.
(function registerBeaconData(BOB) {
  var BEACON_DEFS = [
    { id: 'saltspire', name: 'Saltspire', systemId: 'sys-01', doomSol: 0, isHome: true, style: 'lantern', color: '#F5B942',
      lore: 'Home beacon. The last lamp that never goes out. Every run starts and, if it ends well, ends here.' },
    { id: 'brinegate', name: 'Brinegate', systemId: 'sys-03', doomSol: 6, isHome: false, style: 'lantern', color: '#F5B942',
      lore: 'The gate beacon. It stands clear of the giant\u2019s disc now — the lamp is not part of the planet.' },
    { id: 'velvetfall', name: 'Velvetfall', systemId: 'sys-04', doomSol: 6, isHome: false, style: 'crystal', color: '#9FD8E8',
      lore: 'Ice-crystal lamp. Cold light, warm welcome, the quietest dock in the shoal.' },
    { id: 'driftspire', name: 'Driftspire', systemId: 'sys-05', doomSol: 5, isHome: false, style: 'spire', color: '#FFE49E',
      lore: 'The spire lamp. It sways a little in the fog. Runners pretend not to notice.' },
    { id: 'tidedeep', name: 'Tidedeep', systemId: 'sys-06', doomSol: 5, isHome: false, style: 'lantern', color: '#4EA8A2',
      lore: 'Deep-water lamp. The tide tries to take it every sol. The tide has not won yet.' },
    { id: 'sablelight', name: 'Sablelight', systemId: 'sys-07', doomSol: 5, isHome: false, style: 'lantern', color: '#FF7B54',
      lore: 'The verge lamp — the last beacon before the dark. Fog tier 5, double pay, last safe dock.' }
  ];

  function listBeacons() {
    return BEACON_DEFS.map(function (def) {
      return {
        id: def.id, name: def.name, systemId: def.systemId,
        doomSol: def.doomSol, isHome: def.isHome, style: def.style,
        color: def.color, lore: def.lore
      };
    });
  }

  function getBeaconDef(id) {
    for (var i = 0; i < BEACON_DEFS.length; i++) {
      if (BEACON_DEFS[i].id === id) return BEACON_DEFS[i];
    }
    return BEACON_DEFS[0];
  }

  function litBeaconCount(sol) {
    var n = 0;
    for (var i = 0; i < BEACON_DEFS.length; i++) {
      if (BEACON_DEFS[i].doomSol === 0 || sol < BEACON_DEFS[i].doomSol) n++;
    }
    return n;
  }

  BOB.register('BeaconData', {
    listBeacons: listBeacons,
    getBeaconDef: getBeaconDef,
    litBeaconCount: litBeaconCount,
    BEACON_COUNT: BEACON_DEFS.length
  });
})(window.BOB);
