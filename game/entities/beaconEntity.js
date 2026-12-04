(function (BOB) {
  'use strict';

  function getBeaconVisualSpec(beacon) {
    var styles = {
      cathedral_spire: { spireH: 54, ringR: 38, pylons: 4 },
      ring_relay: { spireH: 42, ringR: 46, pylons: 6 },
      arch_beacon: { spireH: 48, ringR: 42, pylons: 4 },
      pendulum_tower: { spireH: 56, ringR: 34, pylons: 3 },
      bell_buoy: { spireH: 44, ringR: 36, pylons: 4 },
      outer_prism: { spireH: 50, ringR: 40, pylons: 5 }
    };
    return styles[beacon && beacon.style] || styles.cathedral_spire;
  }

  BOB.register('BeaconEntity', {
    getBeaconVisualSpec: getBeaconVisualSpec
  });
})(window.BOB);
