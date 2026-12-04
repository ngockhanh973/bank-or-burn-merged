// telemetryRecorder.js — the telemetry: one snapshot per sol, for the debrief.
// Every sol, the recorder takes a snapshot: banked, hold, chain, oil,
// fog tier, pressure, risk, rivals' banked totals. The snapshots are
// the debrief's evidence and the postmortem's witnesses — when the
// run ends, the question is never "what happened", it is "what was
// true at the time", and the snapshots answer it. Six snapshots, one
// per sol, no wall-clock, no guessing.
(function registerTelemetryRecorder(BOB) {
  function snapshot(state) {
    var sol = (state.clock && state.clock.sol) || 1;
    var risk = BOB.RiskMeter ? BOB.RiskMeter.riskFor(state) : { value: 0 };
    var pressure = BOB.FogPressure ? BOB.FogPressure.pressure(state) : { value: 0 };
    var rivals = (state.rivals || []).map(function (r) {
      return { id: r.id, name: r.name, banked: r.bankedTotal || 0, hold: r.holdValue || 0 };
    });
    var snap = {
      sol: sol,
      banked: (state.runLedger && state.runLedger.totals && state.runLedger.totals.bankedTotal) || state.banked || 0,
      hold: (state.chain && state.chain.totalHoldValue) || 0,
      chain: (state.chain && state.chain.level) || 0,
      oil: (state.oil && state.oil.current) || 0,
      fogTier: 1,
      risk: risk.value,
      pressure: pressure.value,
      rivals: rivals
    };
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) snap.fogTier = state.systems[i].currentFogTier || 1;
      }
    }
    if (!state.telemetrySnapshots) state.telemetrySnapshots = [];
    state.telemetrySnapshots[sol - 1] = snap;
    return snap;
  }

  function list(state) {
    return (state.telemetrySnapshots || []).filter(function (s) { return !!s; });
  }

  BOB.register('TelemetryRecorder', {
    snapshot: snapshot,
    list: list
  });
})(window.BOB);
