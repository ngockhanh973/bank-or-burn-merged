(function (BOB) {
  'use strict';

  var listeners = Object.create(null);
  var recentHistory = [];

  function on(eventName, fn) {
    if (!listeners[eventName]) {
      listeners[eventName] = [];
    }
    listeners[eventName].push(fn);
    return function unsubscribe() {
      off(eventName, fn);
    };
  }

  function off(eventName, fn) {
    var list = listeners[eventName];
    if (!list) return;
    for (var i = list.length - 1; i >= 0; i--) {
      if (list[i] === fn) {
        list.splice(i, 1);
      }
    }
  }

  function emit(eventName, payload) {
    recentHistory.push({
      type: eventName,
      payload: payload,
      at: Date.now()
    });
    if (recentHistory.length > 80) {
      recentHistory.shift();
    }
    var list = listeners[eventName];
    if (!list || list.length === 0) return;
    var snapshot = list.slice();
    for (var i = 0; i < snapshot.length; i++) {
      snapshot[i](payload);
    }
  }

  function clearAll() {
    listeners = Object.create(null);
    recentHistory.length = 0;
  }

  function getHistory() {
    return recentHistory.slice();
  }

  BOB.register('Events', {
    on: on,
    off: off,
    emit: emit,
    clearAll: clearAll,
    getHistory: getHistory
  });
})(window.BOB);
