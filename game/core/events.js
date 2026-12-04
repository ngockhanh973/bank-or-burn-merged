// events.js — the event bus: one place where things announce themselves.
// The game is event-driven in one narrow way: systems announce what
// happened ('find', 'bank', 'strand', 'solAdvance', 'longDark',
// 'burnJump', 'refitBuy'), and the ledger listens. The bus is dumb
// on purpose: on subscribes, off unsubscribes, emit calls every
// subscriber with the payload, clearAll empties the table (used on a
// restart, so the old run's listeners never hear the new run), and
// getHistory returns the recent emissions for debugging. No priorities,
// no once, no wildcards — the ledger is the only long-lived listener,
// and it re-subscribes per run.
(function registerEvents(BOB) {
  var listeners = {};
  var history = [];

  function on(event, fn) {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(fn);
    return fn;
  }

  function off(event, fn) {
    var list = listeners[event];
    if (!list) return;
    if (!fn) {
      listeners[event] = [];
      return;
    }
    for (var i = list.length - 1; i >= 0; i--) {
      if (list[i] === fn) list.splice(i, 1);
    }
  }

  function emit(event, payload) {
    history.push({ event: event, payload: payload || null });
    if (history.length > 200) history.shift();
    var list = (listeners[event] || []).slice();
    for (var i = 0; i < list.length; i++) {
      try { list[i](payload); } catch (err) { /* a failing listener must not kill the emit */ }
    }
    return list.length;
  }

  function clearAll() {
    listeners = {};
    history = [];
  }

  function getHistory() {
    return history.slice();
  }

  BOB.register('Events', {
    on: on,
    off: off,
    emit: emit,
    clearAll: clearAll,
    getHistory: getHistory
  });
})(window.BOB);
