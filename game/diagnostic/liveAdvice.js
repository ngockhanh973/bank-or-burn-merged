// liveAdvice.js — the one best thing to do right now, with the number on it.
// The player is always one decision away from banking or stranding, and
// the advice never hedges: it reads the hold, the oil, the chain, the
// nearest lit beacon and the fog, and returns a single line. No "maybe".
// The line always carries a number — a bank value, an oil count, a
// distance — because a decision without a number is a guess.
(function registerLiveAdvice(BOB) {
  function getAdvice(state) {
    var chain = state.chain || {};
    var oil = state.oil || {};
    var clock = state.clock || {};
    var stats = state.stats || {};
    var hold = chain.totalHoldValue || 0;
    var level = chain.level || 0;
    var oilNow = oil.current || 0;
    var sol = clock.sol || 1;

    if (oilNow <= 0) {
      return {
        action: 'strand-risk',
        text: 'OIL 0 — YOU ARE STRANDING. THRUST IS DEAD: LET THE DRIFT CARRY YOU, OR BURN THE HOLD TO JUMP.',
        value: 0,
        priority: 100
      };
    }
    if (oilNow <= 10) {
      var hint = BOB.BeaconRouteHint ? BOB.BeaconRouteHint.findNearestLitBeacon(state) : null;
      var where = hint ? hint.beaconName : 'A LIT BEACON';
      return {
        action: 'buy-oil',
        text: 'OIL ' + oilNow + ' — CRITICAL. FLY TO ' + where.toUpperCase() + ' AND BUY 40 OIL FOR 25 BANKED.',
        value: oilNow,
        priority: 95
      };
    }
    if (hold >= 300) {
      var near = BOB.BeaconRouteHint ? BOB.BeaconRouteHint.findNearestLitBeacon(state) : null;
      var dest = near ? near.beaconName.toUpperCase() + ' (' + near.distance + 'U)' : 'THE NEAREST LIT BEACON';
      var nextFind = chain.nextFindValue || 0;
      return {
        action: 'bank-now',
        text: 'BEST NOW: BANK AT CHAIN x' + level + ' — +' + hold + ' SAFE, NEXT FIND ONLY +' + nextFind + ' — AT ' + dest + '.',
        value: hold,
        priority: 90
      };
    }
    if (level === 0) {
      var open = 0;
      var firstValue = 10;
      if (state.sites) {
        for (var i = 0; i < state.sites.length; i++) {
          if (!state.sites[i].harvested && state.sites[i].systemId === state.currentSystemId) {
            open++;
            if (open === 1) firstValue = state.sites[i].baseValue || 10;
          }
        }
      }
      return {
        action: 'scan',
        text: 'CHAIN EMPTY — SCAN (SPACE). ' + open + ' SITES OPEN HERE. FIRST FIND +' + firstValue + ' CHARTS, CHAIN STARTS AT x1.',
        value: open,
        priority: 70
      };
    }
    if (level >= 6) {
      return {
        action: 'bank-soon',
        text: 'BEST NOW: BANK AT CHAIN x' + level + ' — +' + hold + ' SAFE, NEXT FIND ONLY +' + (chain.nextFindValue || 0) + '. ONE MORE LINK PAYS DOUBLE, ONE STRAND LOSES IT ALL.',
        value: hold,
        priority: 85
      };
    }
    var nextFind = chain.nextFindValue || 0;
    return {
      action: 'push-on',
      text: 'CHAIN x' + level + ' — NEXT FIND +' + nextFind + ' (HOLD ' + hold + '). PUSH ON WHILE OIL HOLDS — SOL ' + sol + '/6.',
      value: nextFind,
      priority: 60
    };
  }

  BOB.register('LiveAdvice', {
    getAdvice: getAdvice
  });
})(window.BOB);
