(function (BOB) {
  'use strict';

  // The 6 canonical beacons from the approved design
  var BEACONS = [
    {
      id: 'bcn-saltspire',
      name: 'Saltspire',
      systemId: 'sys-01',
      doomSol: 6,
      isHome: true,
      style: 'cathedral_spire',
      color: '#F5B942',
      localX: -390,
      localY: -95,
      lore: 'Home lantern tower of the inner shoal — last light to fall.'
    },
    {
      id: 'bcn-velvetfall',
      name: 'Velvetfall',
      systemId: 'sys-04',
      doomSol: 6,
      isHome: false,
      style: 'ring_relay',
      color: '#F9C968',
      localX: 355,
      localY: -120,
      lore: 'Twin-ring harbor anchored beside Velvetfall\'s ocean swell.'
    },
    {
      id: 'bcn-brinegate',
      name: 'Brinegate',
      systemId: 'sys-07',
      doomSol: 6,
      isHome: false,
      style: 'arch_beacon',
      color: '#FFD27A',
      localX: 340,
      localY: -105,
      lore: 'High brass customs arch guarding the Merrow fog passage.'
    },
    {
      id: 'bcn-driftspire',
      name: 'Driftspire',
      systemId: 'sys-13',
      doomSol: 6,
      isHome: false,
      style: 'pendulum_tower',
      color: '#F5B942',
      localX: 365,
      localY: -115,
      lore: 'Counterweighted mid-belt lighthouse riding the tier-3 current.'
    },
    {
      id: 'bcn-tidedeep',
      name: 'Tidedeep',
      systemId: 'sys-18',
      doomSol: 5,
      isHome: false,
      style: 'bell_buoy',
      color: '#F29F4B',
      localX: 350,
      localY: -110,
      lore: 'Deep-fog mooring bell — rings louder as the squall nears.'
    },
    {
      id: 'bcn-sablelight',
      name: 'Sablelight',
      systemId: 'sys-22',
      doomSol: 5,
      isHome: false,
      style: 'outer_prism',
      color: '#FF985A',
      localX: 360,
      localY: -100,
      lore: 'Outermost prism beacon on the verge — first to be swallowed on Sol 5.'
    }
  ];

  function listBeacons() {
    return BEACONS;
  }

  BOB.register('BeaconData', {
    listBeacons: listBeacons
  });
})(window.BOB);
