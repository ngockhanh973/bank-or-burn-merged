(function (BOB) {
  'use strict';

  function buildForecast(state) {
    var sol = state.clock.sol;
    var merrow = BOB.GameState.getSystemById(state, 'sys-08');
    var solsToMerrowT3 = Math.max(0, 3 - sol);

    var headline;
    var actionLine;
    var detourBurn = 2;

    if (sol <= 2) {
      headline =
        'FOG FRONT: TIER 3 REACHES MERROW IN ' +
        Math.max(1, solsToMerrowT3) +
        ' SOL' +
        (solsToMerrowT3 > 1 ? 'S' : '');
      actionLine = 'BANK BEFORE IT, OR ROUTE AROUND (+' + detourBurn + ' CHARTS BURN)';
    } else if (sol === 3) {
      headline = 'FOG FRONT: TIER 3 AT MERROW — TIER 4 HITS TIDEDEEP IN 1 SOL';
      actionLine = 'BANK AT BRINEGATE OR ROUTE NORTH (+2 CHARTS BURN)';
    } else if (sol === 4) {
      headline = 'FOG FRONT: SABLELIGHT BEACON SWALLOWED IN 1 SOL (SOL 5)';
      actionLine = 'EVACUATE OUTER VERGE NOW (+2 CHARTS BURN TO DRIFTSPIRE)';
    } else if (sol === 5) {
      headline = 'FOG FRONT: SABLELIGHT & TIDEDEEP LOST — LONG DARK IN 1 SOL';
      actionLine = 'RETURN TO SALTSPIRE OR BRINEGATE TO SECURE FINAL BANK';
    } else {
      headline = 'FOG FRONT: FINAL SOL — LONG DARK CLOSES ALL BEACONS';
      actionLine = 'BANK REMAINING HOLD NOW OR RISK 1 LAST TIER-5 FIND';
    }

    var survivingBeacons = BOB.BeaconState.countSurviving(state);
    return {
      sol: sol,
      merrowTier: merrow.currentFogTier,
      survivingBeacons: survivingBeacons,
      headline: headline,
      actionLine: actionLine,
      fullLine: headline + ' — ' + actionLine
    };
  }

  BOB.register('ForecastEngine', {
    buildForecast: buildForecast
  });
})(window.BOB);
