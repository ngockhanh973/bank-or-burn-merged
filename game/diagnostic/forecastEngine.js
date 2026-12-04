// forecastEngine.js — the forecast: what the fog will do, before it does it.
// The fog is not random: it advances one tier per sol from the rim inward,
// and every beacon has a doom sol printed on the chart. The forecast reads
// that schedule and says it in plain words — which beacon dies next, when
// tier 3 reaches Merrow, what the next sol brings. A player who reads the
// forecast and still strands was warned; the postmortem will say so.
(function registerForecastEngine(BOB) {
  function buildForecast(state) {
    var clock = state.clock || {};
    var sol = clock.sol || 1;
    var lines = [];
    var warnings = [];
    var beacons = state.beacons || [];
    var nextDoom = null;
    for (var i = 0; i < beacons.length; i++) {
      var beacon = beacons[i];
      if (beacon.doomSol && beacon.doomSol > sol) {
        if (!nextDoom || beacon.doomSol < nextDoom.doomSol) nextDoom = beacon;
      }
    }
    if (nextDoom) {
      var inSols = nextDoom.doomSol - sol;
      lines.push('NEXT DOOM: ' + nextDoom.name.toUpperCase() + ' GOES DARK IN ' + inSols + ' SOL' + (inSols > 1 ? 'S' : '') + ' (SOL ' + nextDoom.doomSol + ')');
      if (inSols <= 1) warnings.push({ kind: 'doom', beaconId: nextDoom.id, text: nextDoom.name + ' goes dark next sol — bank there now or never' });
    } else {
      lines.push('NO BEACON DOOMED BEFORE THE LONG DARK — SALTSPIRE HOLDS.');
    }
    var fogFront = state.fogFront || {};
    var merrowSol = fogFront.merrowTier3Sol || 3;
    if (sol < merrowSol) {
      lines.push('FOG FRONT: TIER 3 REACHES MERROW IN ' + (merrowSol - sol) + ' SOL' + (merrowSol - sol > 1 ? 'S' : ''));
    } else {
      lines.push('FOG FRONT: TIER 3 REACHED MERROW — HARD FOG NOW');
      warnings.push({ kind: 'fog', systemId: 'sys-02', text: 'Merrow is tier 3+ fog — finds pay x1.5, strands bite harder' });
    }
    var nextSol = Math.min(6, sol + 1);
    lines.push('SOL ' + nextSol + ': FOG +1 EVERYWHERE — RIM PAYS DOUBLE, BITES DOUBLE');
    var storms = state.solStorms || [];
    for (var s = 0; s < storms.length; s++) {
      var storm = storms[s];
      if (storm.sol === nextSol) {
        lines.push('SOL ' + nextSol + ' STORM: ' + (storm.name || 'UNNAMED STORM').toUpperCase() + ' — ' + (storm.effectText || ''));
        warnings.push({ kind: 'storm', sol: nextSol, text: storm.name + ' hits sol ' + nextSol });
      }
    }
    var lit = 0;
    for (var b = 0; b < beacons.length; b++) {
      if (beacons[b].status !== 'doomed') lit++;
    }
    lines.push(lit + ' OF ' + beacons.length + ' BEACONS STILL LIT');
    // Rival forecast: a rival banking ahead of the player is a forecast
    // line, not a sidebar — the same warning class as the fog. The
    // forecast returns an object; the panel prints strings, so push
    // its .line, never the object.
    if (BOB.RivalForecast && typeof BOB.RivalForecast.forecastLine === 'function') {
      try {
        var rivalLine = BOB.RivalForecast.forecastLine(state, sol);
        if (rivalLine) lines.push(typeof rivalLine === 'string' ? rivalLine : (rivalLine.line || ''));
      } catch (e) { /* the rival line is advisory, never fatal */ }
    }
    return {
      sol: sol,
      lines: lines,
      warnings: warnings,
      nextDoom: nextDoom ? { id: nextDoom.id, name: nextDoom.name, doomSol: nextDoom.doomSol, inSols: nextDoom.doomSol - sol } : null,
      merrowTier3Sol: merrowSol,
      litBeacons: lit,
      headline: lines[0] || 'NO FORECAST'
    };
  }

  BOB.register('ForecastEngine', {
    buildForecast: buildForecast
  });
})(window.BOB);
