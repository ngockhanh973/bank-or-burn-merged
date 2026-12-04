(function (BOB) {
  'use strict';

  function buildSchedule(systems, beacons) {
    var bySol = {
      1: { sol: 1, headline: 'SOL 1 — OUTER SHOALS CLEAR', targetSystem: 'Saltspire Haven', tierReached: 1 },
      2: { sol: 2, headline: 'SOL 2 — MIST THICKENS AT RIM', targetSystem: 'Sablelight Verge', tierReached: 2 },
      3: { sol: 3, headline: 'SOL 3 — FOG TIER 3 REACHES MERROW', targetSystem: 'Merrow', tierReached: 3 },
      4: { sol: 4, headline: 'SOL 4 — CORAL SQUALL ENTERS MID BELT', targetSystem: 'Tidedeep', tierReached: 4 },
      5: { sol: 5, headline: 'SOL 5 — OUTER BEACON SWALLOWED', targetSystem: 'Sablelight', tierReached: 5 },
      6: { sol: 6, headline: 'SOL 6 — THE LONG DARK CLOSES IN', targetSystem: 'Saltspire', tierReached: 5 }
    };

    var beaconDoomMap = Object.create(null);
    for (var i = 0; i < beacons.length; i++) {
      beaconDoomMap[beacons[i].id] = beacons[i].doomSol;
    }

    return {
      bySol: bySol,
      beaconDoomMap: beaconDoomMap
    };
  }

  function getNextMilestone(schedule, currentSol) {
    var next = Math.min(6, currentSol + 1);
    return schedule.bySol[next] || schedule.bySol[6];
  }

  BOB.register('FogTimeline', {
    buildSchedule: buildSchedule,
    getNextMilestone: getNextMilestone
  });
})(window.BOB);
