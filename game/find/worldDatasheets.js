// worldDatasheets.js — one datasheet per system: a place, not a dot.
// The star chart, the tooltip and the discovery log all read the same
// datasheet, so a world never changes its story between screens. Each
// datasheet names the archetype, the fog, the find the system is known for,
// and one line of flavour a runner would actually remember.
(function registerWorldDatasheets(BOB) {
  var ARCHETYPE_LABELS = {
    ocean: 'Ocean World',
    tide: 'Tide World',
    ringed: 'Ringed Giant',
    ice: 'Ice Orb',
    spire: 'Spire World',
    deadmoon: 'Dead Moon',
    deadstar: 'Dead Star',
    lava: 'Lava World',
    crystal: 'Crystal World',
    storm: 'Storm World'
  };

  var ARCHETYPE_LINES = {
    ocean: 'Open water under a fog the colour of old tea. The charts float; you fish them out.',
    tide: 'Tides here run sideways. The fog comes in with the water and leaves with the charts.',
    ringed: 'A giant wearing its rings like a gambler wears luck — loudly, and not for long.',
    ice: 'Ice that remembers every ship that ever crossed it. Walk soft, bank fast.',
    spire: 'A single spire, taller than weather, grown out of something that stopped explaining itself.',
    deadmoon: 'A moon that died before the lamps were lit. Its craters count the runs that ended here.',
    deadstar: 'A star that burned out and left its charts behind like an unpaid tab.',
    lava: 'Cracks of light in a dark crust. The ground glows; the finds glow brighter.',
    crystal: 'Crystal fields that ring when the fog moves. The sound carries for sols.',
    storm: 'A storm with a memory and a grudge. It keeps the best finds in its eye.'
  };

  var KNOWN_FINDS = {
    'sys-01': 'Harbour Cache — the first cache every runner learns on.',
    'sys-02': 'Dead Lens — fogged on the inside, worth 25 anyway.',
    'sys-03': 'Salt Choir — five bells that only ring together.',
    'sys-04': 'Frost Shard — shipyard glass, fog-frosted.',
    'sys-05': 'Brass Astrolabe — still points at a burned-down home port.',
    'sys-06': 'Drowned Coffer — weighs like regret.',
    'sys-07': 'Sable Wonder — the fog parts for this one.',
    'sys-08': 'Hollow Star — a dead star, hollowed out, full of charts.',
    'sys-09': 'Pyre Wonder — the cracks glow; so do the finds.',
    'sys-10': 'Glass Cache — sealed in glass, kept its word.',
    'sys-11': 'Ember Relic — smells of iron and old rain.',
    'sys-12': 'Pale Cache — resting between gambles.',
    'sys-13': 'Lantern Relic — one lamp, no keeper, still lit.',
    'sys-14': 'Cinder Coffer — heavy, salt-stained, full.',
    'sys-15': 'Storm Relic — bolted together by hand, in a gale.',
    'sys-16': 'Lumen Wonder — the deep pays double. So does this.',
    'sys-17': 'First Light — the first light the shoal ever kept.',
    'sys-18': 'Kelp Coffer — swaying, heavy, patient.',
    'sys-19': 'Rust Bell — rings low, like a full hold.',
    'sys-20': 'Veil Wonder — the veil lifts for no one twice.',
    'sys-21': 'Blue Lens — sees in blue what others miss.',
    'sys-22': 'Threnody Wonder — the song stops for this one.',
    'sys-23': 'Candle Astrolabe — points home, wherever home went.',
    'sys-24': 'Last Wonder — the last wonder. Make it count.'
  };

  function tierWord(tier) {
    return ['still water', 'thin fog', 'thick fog', 'hard fog', 'the deep'][Math.max(0, Math.min(4, (tier | 0) - 1))];
  }

  function getDatasheet(system, state) {
    var sys = system || { id: 'sys-01', name: 'Saltspire Haven', archetype: 'ocean', baseFogTier: 1, currentFogTier: 1, fogMult: 1, desc: '' };
    var tier = sys.currentFogTier || sys.baseFogTier || 1;
    var mult = sys.fogMult || 1;
    var harvested = 0;
    var open = 4;
    if (state && state.sites) {
      for (var i = 0; i < state.sites.length; i++) {
        var site = state.sites[i];
        if (site.systemId !== sys.id) continue;
        if (site.harvested) harvested++;
      }
      open = 4 - harvested;
    }
    var beacon = null;
    if (state && state.beacons) {
      for (var b = 0; b < state.beacons.length; b++) {
        if (state.beacons[b].systemId === sys.id) beacon = state.beacons[b];
      }
    }
    return {
      systemId: sys.id,
      title: sys.name,
      archetype: sys.archetype,
      archetypeLabel: ARCHETYPE_LABELS[sys.archetype] || 'World',
      flavour: ARCHETYPE_LINES[sys.archetype] || sys.desc || '',
      desc: sys.desc || '',
      fogTier: tier,
      fogWord: tierWord(tier),
      fogMult: mult,
      knownFind: KNOWN_FINDS[sys.id] || 'Uncharted — scan to see what it keeps.',
      sitesOpen: open,
      sitesHarvested: harvested,
      beaconName: beacon ? beacon.name : null,
      beaconStatus: beacon ? beacon.status : null,
      beaconDoomSol: beacon ? beacon.doomSol : null,
      lines: [
        sys.name + ' — ' + (ARCHETYPE_LABELS[sys.archetype] || 'World'),
        'Fog tier ' + tier + ' (' + tierWord(tier) + ') — finds pay x' + mult.toFixed(2),
        'Sites open: ' + open + ' of 4 — known find: ' + (KNOWN_FINDS[sys.id] || 'uncharted'),
        beacon ? ('Beacon ' + beacon.name + ' — ' + beacon.status + (beacon.doomSol ? ', doomed sol ' + beacon.doomSol : '')) : 'No beacon — bank elsewhere, or not at all.'
      ]
    };
  }

  BOB.register('WorldDatasheets', {
    getDatasheet: getDatasheet,
    ARCHETYPE_LABELS: ARCHETYPE_LABELS,
    ARCHETYPE_LINES: ARCHETYPE_LINES
  });
})(window.BOB);
