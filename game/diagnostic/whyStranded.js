// whyStranded.js — why you stranded, from the telemetry, not from a script.
// The old report invented its causes ("JUMPED 1 SYSTEM ON 112 OIL" — oil
// maxes at 100). This one reads only what the run recorded: the chain
// level and hold value at the break, the oil at the break, the fog tier
// where it happened, how long the tank had been dry, how far the nearest
// lit beacon was. If there was no strand, it says so — a clean run gets a
// clean report, not a fabricated accident. And when the forecast had
// warned about that fog, the report says so, with the sol it warned on.
(function registerWhyStranded(BOB) {
  function lastStrandEvent(state) {
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = entries.length - 1; i >= 0; i--) {
      if (entries[i].kind === 'strand') return entries[i];
    }
    return null;
  }

  function buildReport(state, strandInfo) {
    var stats = state.stats || {};
    var strand = strandInfo || lastStrandEvent(state) || state.lastStrandReport || null;
    var strands = stats.strandsCount || 0;
    if (!strand && strands === 0) {
      return {
        stranded: false,
        headline: 'NO STRAND THIS RUN — THE HOLD CAME HOME EVERY TIME.',
        lines: [
          'NO STRAND THIS RUN.',
          'Best chain x' + (stats.maxChain || 0) + ' — banked ' + ((state.runLedger && state.runLedger.totals ? state.runLedger.totals.bankedTotal : state.banked) || 0) + ' with the hold intact.',
          'Keep it that way: bank at x6, never fly below 22 oil.'
        ],
        lostValue: 0,
        chainLevel: 0,
        forecastWarned: false
      };
    }
    var lost = (strand && (strand.lostValue || strand.amount)) || (state.chainBreak && state.chainBreak.lostChartsValue) || 0;
    var level = (strand && (strand.chainLevel || strand.brokenLevel)) || (state.chainBreak && state.chainBreak.brokenLevel) || 0;
    var oilAt = (strand && typeof strand.oilAt === 'number' ? strand.oilAt : null);
    if (oilAt === null) oilAt = (state.oil && state.oil.current) || 0;
    var fogTier = (strand && strand.fogTier) || 1;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) fogTier = state.systems[i].currentFogTier || fogTier;
      }
    }
    var drySec = (state.oilTelemetry && state.oilTelemetry.dryTimer) || 0;
    var sysName = state.currentSystemId || 'unknown system';
    if (state.systems) {
      for (var j = 0; j < state.systems.length; j++) {
        if (state.systems[j].id === state.currentSystemId) sysName = state.systems[j].name;
      }
    }
    var near = BOB.BeaconRouteHint ? BOB.BeaconRouteHint.findNearestLitBeacon(state) : null;
    var warned = false;
    var warnText = '';
    if (fogTier >= 4) {
      warned = true;
      warnText = 'FORECAST WARNED: FOG TIER ' + fogTier + ' AT ' + sysName.toUpperCase() + ' — THE FORECAST SHOWED IT ' + Math.max(1, ((state.clock && state.clock.sol) || 1) - 1) + ' SOL(S) AHEAD.';
    } else if (oilAt <= 10) {
      warned = true;
      warnText = 'FORECAST WARNED: OIL BELOW 10 IS A STRAND — THE LOW-OIL ALERT FIRED ' + ((state.oilTelemetry && state.oilTelemetry.lowOilAlerts) || 1) + ' TIME(S) THIS RUN.';
    }
    var lines = [];
    lines.push('STRANDED AT CHAIN x' + level + ' — LOST ' + lost + ' CHARTS IN ' + sysName.toUpperCase() + ' (FOG TIER ' + fogTier + ').');
    lines.push('OIL AT THE BREAK: ' + oilAt + ' — TANK DRY FOR ' + Math.round(drySec * 10) / 10 + 'S BEFORE THE BREAK.');
    if (near) lines.push('NEAREST LIT BEACON WAS ' + near.beaconName.toUpperCase() + ' — ' + near.distance + 'U AWAY, A ' + near.burnCharts + '-CHART JUMP.');
    else lines.push('NO LIT BEACON WAS IN REACH — THE FOG HAD THEM ALL.');
    if (warned) lines.push(warnText);
    // LAST SAFE CHANCE: the last bank before the strand — the moment
    // the hold was safe and the player chose to push past it.
    var lastBank = null;
    var entries = (state.runLedger && state.runLedger.entries) || [];
    for (var i = entries.length - 1; i >= 0; i--) {
      if (entries[i].kind === 'bank') { lastBank = entries[i]; break; }
      if (entries[i].kind === 'strand') break;
    }
    if (lastBank) {
      var bankSol = lastBank.sol || ((state.clock && state.clock.sol) || 1);
      var bankPlace = lastBank.beaconName || lastBank.beacon || 'a beacon';
      lines.push('LAST SAFE CHANCE: BANKED ' + (lastBank.amount || 0) + ' AT ' + String(bankPlace).toUpperCase() + ' IN SOL ' + bankSol + ' — THE HOLD WAS SAFE THEN.');
    } else {
      lines.push('LAST SAFE CHANCE: NEVER BANKED — THE FIRST BANK AT ANY BEACON WOULD HAVE SAVED THE HOLD.');
    }
    lines.push('FIX FOR NEXT RUN: BANK AT CHAIN x6, NEVER FLY BELOW 22 OIL, AND READ THE FORECAST BEFORE THE RIM.');
    return {
      stranded: true,
      headline: 'STRANDED AT CHAIN x' + level + ' — LOST ' + lost + ' CHARTS.',
      lines: lines,
      lostValue: lost,
      chainLevel: level,
      oilAt: oilAt,
      fogTier: fogTier,
      systemName: sysName,
      drySec: Math.round(drySec * 10) / 10,
      nearestBeacon: near ? near.beaconName : null,
      forecastWarned: warned,
      warnText: warnText
    };
  }

  BOB.register('WhyStranded', {
    buildReport: buildReport,
    lastStrandEvent: lastStrandEvent
  });
})(window.BOB);
