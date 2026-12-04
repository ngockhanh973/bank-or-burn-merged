// audioEngine.js — the audio engine: one context, one mute, no surprises.
// Web audio needs a gesture before it makes a sound, so the engine
// owns the shared context and creates it lazily on the first input.
// The three stingers (ping, bank chime, strand sting) share the
// context — they never create their own — and the engine owns the mute
// toggle (M is taken by the chart; the mute lives on the pause screen
// and on the engine itself). All sound is synthesized: no files, no
// loading, no autoplay fights.
(function registerAudioEngine(BOB) {
  var muted = false;

  function ensureCtx() {
    if (window.__bobAudioCtx) return window.__bobAudioCtx;
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      window.__bobAudioCtx = new Ctor();
    } catch (err) {
      return null;
    }
    return window.__bobAudioCtx;
  }

  function resume() {
    var ctx = ensureCtx();
    if (ctx && ctx.state === 'suspended') {
      try { ctx.resume(); } catch (err) { /* resume is best-effort */ }
    }
    return ctx;
  }

  function setMuted(value) {
    muted = !!value;
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function tone(freq, durationSec, type, gainValue) {
    if (muted) return false;
    var ctx = ensureCtx();
    if (!ctx) return false;
    try {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq || 440;
      gain.gain.setValueAtTime(gainValue || 0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (durationSec || 0.2));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (durationSec || 0.2));
      return true;
    } catch (err) {
      return false;
    }
  }

  BOB.register('AudioEngine', {
    ensureCtx: ensureCtx,
    resume: resume,
    setMuted: setMuted,
    isMuted: isMuted,
    tone: tone
  });
})(window.BOB);
