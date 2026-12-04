(function (BOB) {
  'use strict';

  function createLog() {
    return {
      entries: []
    };
  }

  function addEntry(log, entry) {
    log.entries.unshift({
      sol: entry.sol || 1,
      systemName: entry.systemName || '',
      text: entry.text || '',
      type: entry.type || 'info',
      value: entry.value || 0
    });
    if (log.entries.length > 64) {
      log.entries.length = 64;
    }
  }

  function getRecentLines(log, count) {
    var n = count || 3;
    var out = [];
    for (var i = 0; i < Math.min(n, log.entries.length); i++) {
      out.push(log.entries[i]);
    }
    return out;
  }

  BOB.register('DiscoveryLog', {
    createLog: createLog,
    addEntry: addEntry,
    getRecentLines: getRecentLines
  });
})(window.BOB);
