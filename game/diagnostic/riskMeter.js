// riskMeter.js — the risk, 0 to 100: how likely the hold is to burn.
// The risk meter is not a vibe: it is four numbers, weighted. The
// chain level is the largest — a chain of 7 is 35 points of risk
// before anything else. The oil is the second: below 22, the risk
// climbs fast. The fog tier is the third: tier 5 is 15 points. The
// distance to the nearest lit beacon is the fourth: far from a lamp,
// the hold is far from safety. 0–25 is green, 26–50 amber, 51–75
// coral, 76–100 red — the same colors as the chain pill.
(function registerRiskMeter(BOB) {
  function riskFor(state) {
    var chain = state.chain || {};
    var level = chain.level || 0;
    var hold = chain.totalHoldValue || 0;
    var chainPart = Math.min(35, level * 5);
    var oil = state.oil || {};
    var oilPart = 0;
    if ((oil.current || 0) <= 10) oilPart = 25;
    else if ((oil.current || 0) <= 22) oilPart = 18;
    else if ((oil.current || 0) <= 40) oilPart = 10;
    var fogTier = 1;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) fogTier = state.systems[i].currentFogTier || 1;
      }
    }
    var fogPart = (fogTier - 1) * 4;
    var dist = (state.ship && state.ship.beaconDist) || 0;
    var distPart = dist > 600 ? 15 : dist > 350 ? 10 : dist > 180 ? 5 : 0;
    var value = Math.max(0, Math.min(100, chainPart + oilPart + fogPart + distPart));
    return {
      value: value,
      chainPart: chainPart,
      oilPart: oilPart,
      fogPart: fogPart,
      distPart: distPart,
      hold: hold,
      level: level,
      band: value <= 25 ? 'LOW' : value <= 50 ? 'WATCH IT' : value <= 75 ? 'HIGH' : 'BURNING',
      line: 'RISK ' + value + '% — ' + (value <= 25 ? 'LOW' : value <= 50 ? 'WATCH IT' : value <= 75 ? 'HIGH' : 'BURNING') + ' · HOLD ' + hold + ' AT CHAIN x' + level
    };
  }

  BOB.register('RiskMeter', {
    riskFor: riskFor
  });
})(window.BOB);
