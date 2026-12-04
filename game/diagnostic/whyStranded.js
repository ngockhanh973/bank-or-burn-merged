(function (BOB) {
  'use strict';

  function buildReport(state, causeCode) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var tier = sys.currentFogTier || 1;
    var chainLvl = state.chain.level;
    var holdVal = state.chain.totalHoldValue;
    var recentJumps = BOB.BurnLedger.countRecentRiskyJumps(state.burnLedger, state.clock.sol);
    var lastJump = state.burnLedger.entries[state.burnLedger.entries.length - 1] || null;
    var oilAtLastJump = lastJump ? lastJump.oilBefore : Math.max(8, Math.round(state.oil.current + 12));
    var jumpsShown = Math.max(1, recentJumps);
    var solsWarned = Math.max(1, Math.min(3, tier - 1));
    var nearestBeacon = BOB.BeaconRouteHint.findNearestLitBeacon(state);
    var safeBeaconName = state.telemetry.lastBeaconName || (nearestBeacon ? nearestBeacon.beacon.name : 'Brinegate');

    var whatBroke =
      causeCode === 'FOG_WALL'
        ? 'LINGERED TOO LONG IN ' + sys.name.toUpperCase() + ' — ENGULFED BY FOG TIER ' + tier
        : 'JUMPED ' +
          jumpsShown +
          ' SYSTEM' +
          (jumpsShown > 1 ? 'S' : '') +
          ' ON ' +
          oilAtLastJump +
          ' OIL — RAN DRY IN FOG TIER ' +
          tier;

    var atLoad =
      'CHAIN x' +
      chainLvl +
      ' · ' +
      BOB.Math2D.formatNumber(holdVal) +
      ' CHARTS IN HOLD (' +
      state.chain.hold.length +
      '/' +
      state.chain.holdCapacity +
      ')';

    var forecastLine = 'FORECAST WARNED ' + solsWarned + ' SOL' + (solsWarned > 1 ? 'S' : '') + ' AHEAD';
    var lastSafeChance =
      'LAST SAFE CHANCE: BANK AT ' + safeBeaconName.toUpperCase() + ' BEFORE TIER ' + Math.max(2, tier);
    var safeChainCap = Math.max(3, chainLvl - 1);
    var fixLine =
      causeCode === 'FOG_WALL'
        ? 'FIX: BANK AT CHAIN x' + safeChainCap + ' BEFORE FOG FRONT CLOSES UNDER 1.0 AU'
        : 'FIX: BANK AT CHAIN x' + safeChainCap + ' WHEN OIL <20 (BUY 40 OIL FOR 25 BANKED)';

    return {
      causeCode: causeCode,
      sol: state.clock.sol,
      systemName: sys.name,
      fogTier: tier,
      chainLevel: chainLvl,
      lostValue: holdVal,
      headline: 'STRANDED AT CHAIN x' + chainLvl + ' — ' + BOB.Math2D.formatNumber(holdVal) + ' CHARTS LOST',
      whatBroke: whatBroke,
      atLoad: atLoad,
      forecastLine: forecastLine,
      lastSafeChance: lastSafeChance,
      fixLine: fixLine,
      combinedLine: whatBroke + ' · ' + forecastLine + ' · ' + lastSafeChance + ' — ' + fixLine
    };
  }

  BOB.register('WhyStranded', {
    buildReport: buildReport
  });
})(window.BOB);
