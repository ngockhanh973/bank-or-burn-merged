// discoveryLog.js — the log: what you found, in order, with the numbers.
// The discovery log is the run's memory: every find, every milestone,
// every rival encounter, newest last, capped at 40 entries. The UI
// shows the last five. A find's line carries its value and its chain
// level, because a log without numbers is a diary, and this game keeps
// a ledger.
(function registerDiscoveryLog(BOB) {
  function addEntry(state, entry) {
    if (!state.discoveryLog) state.discoveryLog = { entries: [] };
    var e = {
      name: entry.name || entry.siteName || 'FIND',
      value: entry.value || 0,
      chainLevel: entry.chainLevel || 0,
      fogTier: entry.fogTier || 0,
      kind: entry.kind || 'find',
      sol: entry.sol || ((state.clock && state.clock.sol) || 1)
    };
    state.discoveryLog.entries.push(e);
    if (state.discoveryLog.entries.length > 40) {
      state.discoveryLog.entries.splice(0, state.discoveryLog.entries.length - 40);
    }
    return e;
  }

  function entries(state) {
    return ((state.discoveryLog && state.discoveryLog.entries) || []).slice();
  }

  function lastEntries(state, count) {
    var all = entries(state);
    return all.slice(Math.max(0, all.length - (count || 5)));
  }

  BOB.register('DiscoveryLog', {
    addEntry: addEntry,
    entries: entries,
    lastEntries: lastEntries
  });
})(window.BOB);
