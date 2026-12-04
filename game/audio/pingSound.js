// pingSound.js — the scan ping: one clean blip that says "I looked".
// A ping is a short sine sweep, 880 Hz down to 620 Hz in 0.18 seconds,
// with a soft echo a beat later — the sound of a lantern sweeping dark
// water. The pitch rises with the chain level, because a bigger chain
// deserves a brighter ping. Audio starts only after the first user
// gesture (browser rule); before that, play() is a silent no-op.
(function registerPingSound(BOB) {
  var ctx = null;
  var muted = false;

  function ensureCtx() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      window.__bobAudioCtx = ctx;
    } catch (err) {
      ctx = null;
    }
    return ctx;
  }

  function getCtx() {
    if (window.__bobAudioCtx) ctx = window.__bobAudioCtx;
    return ctx || ensureCtx();
  }

  function setMuted(value) {
    muted = !!value;
  }

  function play(state) {
    if (muted) return false;
    var ac = getCtx();
    if (!ac || ac.state === 'suspended') return false;
    try {
      var level = (state && state.chain && state.chain.level) || 0;
      var base = 820 + level * 30;
      var now = ac.currentTime;
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.7, now + 0.18);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      var echo = ac.createOscillator();
      var echoGain = ac.createGain();
      echo.type = 'sine';
      echo.frequency.setValueAtTime(base * 0.5, now + 0.16);
      echoGain.gain.setValueAtTime(0.0001, now + 0.16);
      echoGain.gain.exponentialRampToValueAtTime(0.07, now + 0.18);
      echoGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      echo.connect(echoGain);
      echoGain.connect(ac.destination);
      echo.start(now + 0.16);
      echo.stop(now + 0.42);
      return true;
    } catch (err) {
      return false;
    }
  }

  BOB.register('PingSound', {
    play: play,
    getCtx: getCtx,
    setMuted: setMuted
  });
})(window.BOB);
