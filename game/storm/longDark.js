// longDark.js — the end: the Long Dark comes at 720 seconds, win or lose.
// There are two endings, and both are honest. Victory: the clock
// reaches the end and the hold is banked — once, exactly, the hold
// value as it stands, no chain multiplier, because the hold is already
// chain-multiplied at collection and banking it again at the chain
// level would count the gamble twice. Then the debrief. The Long Dark:
// the clock reaches the end and the run is over — the ship is still
// out there, the lamp is the only light, and the debrief says what the
// run was worth, including what was still in the hold when the dark
// took it.
(function registerLongDark(BOB) {
  function finish(state, endReason) {
    state.mode = 'debrief';
    if (BOB.SolArc && typeof BOB.SolArc.finalize === 'function') {
      try { BOB.SolArc.finalize(state); } catch (err) { /* arc finalize is best-effort */ }
    }
    if (BOB.TelemetryRecorder && typeof BOB.TelemetryRecorder.snapshot === 'function') {
      try { BOB.TelemetryRecorder.snapshot(state); } catch (err) { /* snapshot is best-effort */ }
    }
    state.debrief = BOB.DebriefBuilder
      ? BOB.DebriefBuilder.build(state)
      : null;
    if (state.stats) state.stats.endReason = endReason;
    if (BOB.SaveRun) {
      try { BOB.SaveRun.recordCompletedRun(state); } catch (err) { /* saving is best-effort */ }
    }
    return state.debrief;
  }

  function triggerVictory(state) {
    var hold = (state.chain && state.chain.totalHoldValue) || 0;
    var banked = 0;
    if (hold > 0 && BOB.Banking) {
      banked = BOB.Banking.bankHold(state);
    }
    if (state.stats) state.stats.victory = true;
    if (state.solArc) state.solArc.recordedFirstBank = true;
    if (BOB.Events) {
      try { BOB.Events.emit('victory', { banked: banked, total: state.banked || 0 }); } catch (err) { /* event is best-effort */ }
    }
    return finish(state, 'victory');
  }

  function triggerLongDark(state) {
    var hold = (state.chain && state.chain.totalHoldValue) || 0;
    if (BOB.Events) {
      try { BOB.Events.emit('longDark', { holdLost: hold, banked: state.banked || 0 }); } catch (err) { /* event is best-effort */ }
    }
    return finish(state, 'longDark');
  }

  BOB.register('LongDark', {
    triggerVictory: triggerVictory,
    triggerLongDark: triggerLongDark
  });
})(window.BOB);
