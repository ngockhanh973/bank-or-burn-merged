(function (BOB) {
  'use strict';

  var ctx = null;
  var muted = false;

  function unlock() {
    if (muted) return null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, duration, type, gainPeak, endFreq) {
    if (muted || !ctx) return;
    try {
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainPeak || 0.08, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {
      // ignore headless audio errors
    }
  }

  function setMuted(v) {
    muted = !!v;
  }

  BOB.register('AudioEngine', {
    unlock: unlock,
    playTone: playTone,
    setMuted: setMuted
  });
})(window.BOB);
