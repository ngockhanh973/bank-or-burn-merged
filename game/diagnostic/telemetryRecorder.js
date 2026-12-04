(function (BOB) {
  'use strict';

  function createTelemetry() {
    return {
      jumps: [],
      docks: [],
      lastBeaconName: 'Saltspire',
      lastBeaconSol: 1
    };
  }

  function recordJump(tel, info) {
    tel.jumps.push(info);
    if (tel.jumps.length > 40) tel.jumps.shift();
  }

  function recordBeaconDock(tel, info) {
    tel.docks.push(info);
    tel.lastBeaconName = info.beaconName;
    tel.lastBeaconSol = info.sol;
  }

  BOB.register('TelemetryRecorder', {
    createTelemetry: createTelemetry,
    recordJump: recordJump,
    recordBeaconDock: recordBeaconDock
  });
})(window.BOB);
