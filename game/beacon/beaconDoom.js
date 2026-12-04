(function (BOB) {
  'use strict';

  function evaluateBeaconDoom(state, currentSol) {
    var newlySwallowed = [];
    for (var i = 0; i < state.beacons.length; i++) {
      var b = state.beacons[i];
      if (b.status === 'swallowed') continue;

      if (currentSol >= b.doomSol && !b.isHome) {
        b.status = 'swallowed';
        newlySwallowed.push(b);
        BOB.DiscoveryLog.addEntry(state.discoveryLog, {
          sol: currentSol,
          systemName: b.name,
          text: 'S' + currentSol + ' ' + b.name + ' beacon swallowed by fog!',
          type: 'doom'
        });
        BOB.SolArc.addNote(state, currentSol, b.name + ' lost');
      } else if (currentSol === b.doomSol - 1 && !b.isHome) {
        b.status = 'threatened';
      }
    }

    if (newlySwallowed.length > 0) {
      state.storyBanner =
        newlySwallowed[0].name.toUpperCase() +
        ' BEACON SWALLOWED BY FOG — RE-ROUTE TO AN INNER LANTERN.';
    }
    return newlySwallowed;
  }

  BOB.register('BeaconDoom', {
    evaluateBeaconDoom: evaluateBeaconDoom
  });
})(window.BOB);
