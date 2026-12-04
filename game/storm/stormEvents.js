// stormEvents.js — the storm log: every storm, its sol, its effect.
// The six storms are not surprises: they are on the calendar, and the
// calendar is in the log. Each event records the sol, the storm's name,
// what it changed (fog +1 tier everywhere, wall +6%, and so on), and
// whether it is still active. The forecast reads the log to say what
// is coming; the postmortem reads it to say what was happening when
// the run broke.
(function registerStormEvents(BOB) {
  function record(state, event) {
    if (!state.stormEvents) state.stormEvents = { entries: [] };
    var e = {
      sol: event.sol || ((state.clock && state.clock.sol) || 1),
      name: event.name || 'STORM',
      effect: event.effect || '',
      wallDelta: event.wallDelta || 0,
      tierDelta: event.tierDelta || 0,
      rivalDelta: event.rivalDelta || 0,
      active: event.active !== false
    };
    state.stormEvents.entries.push(e);
    if (state.stormEvents.entries.length > 24) state.stormEvents.entries.shift();
    return e;
  }

  function list(state) {
    return ((state.stormEvents && state.stormEvents.entries) || []).slice();
  }

  function activeForSol(state, sol) {
    var out = [];
    var entries = list(state);
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].sol === sol && entries[i].active) out.push(entries[i]);
    }
    return out;
  }

  BOB.register('StormEvents', {
    record: record,
    list: list,
    activeForSol: activeForSol
  });
})(window.BOB);
