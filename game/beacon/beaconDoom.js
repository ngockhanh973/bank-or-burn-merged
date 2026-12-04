// beaconDoom.js — the doom schedule: lamps go out on time, never early.
// Every beacon except home has a doom sol: Sablelight, Driftspire and
// Tidedeep go dark on sol 5; Brinegate and Velvetfall on sol 6. One sol
// before its doom a beacon is THREATENED — it flickers, and the forecast
// says so. On its doom sol it is DOOMED — dark, undockable, and the fog
// owns the berth. The home beacon never dies: the run ends at the Long
// Dark, not at a dead lamp.
(function registerBeaconDoom(BOB) {
  function updateDoom(state, sol) {
    var currentSol = sol || ((state.clock && state.clock.sol) || 1);
    var changed = [];
    var beacons = state.beacons || [];
    for (var i = 0; i < beacons.length; i++) {
      var beacon = beacons[i];
      if (!beacon.doomSol) continue;
      var next = beacon.status;
      if (currentSol >= beacon.doomSol) next = 'doomed';
      else if (currentSol >= beacon.doomSol - 1) next = 'threatened';
      else next = 'lit';
      if (next !== beacon.status) {
        beacon.status = next;
        beacon.lit = next !== 'doomed';
        changed.push({ id: beacon.id, name: beacon.name, status: next, sol: currentSol });
      }
    }
    return changed;
  }

  function nextDoom(state) {
    var sol = (state.clock && state.clock.sol) || 1;
    var best = null;
    var beacons = state.beacons || [];
    for (var i = 0; i < beacons.length; i++) {
      var beacon = beacons[i];
      if (beacon.doomSol && beacon.doomSol > sol) {
        if (!best || beacon.doomSol < best.doomSol) best = beacon;
      }
    }
    return best ? { id: best.id, name: best.name, doomSol: best.doomSol, inSols: best.doomSol - sol } : null;
  }

  function isDoomed(state, beaconId) {
    var beacons = state.beacons || [];
    for (var i = 0; i < beacons.length; i++) {
      if (beacons[i].id === beaconId) return beacons[i].status === 'doomed';
    }
    return false;
  }

  BOB.register('BeaconDoom', {
    updateDoom: updateDoom,
    nextDoom: nextDoom,
    isDoomed: isDoomed
  });
})(window.BOB);
