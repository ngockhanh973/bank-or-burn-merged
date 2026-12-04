// strandSting.js — the strand sting: the worst sound in the game.
// A strand is the chain breaking, so it sounds like breaking: a low
// dissonant fall — two detuned saws sliding down a minor second, then a
// hollow thud. It is short, because the pain is short; the number on the
// screen does the rest. It plays once per strand, never on a loop.
(function registerStrandSting(BOB) {
  var muted = false;

  function getCtx() {
    if (BOB.PingSound && typeof BOB.PingSound.getCtx === 'function') return BOB.PingSound.getCtx();
    return window.__bobAudioCtx || null;
  }

  function setMuted(value) {
    muted = !!value;
  }

  function play(state) {
    if (muted) return false;
    var ac = getCtx();
    if (!ac || ac.state === 'suspended') return false;
    try {
      var now = ac.currentTime;
      var freqs = [220, 233.08];
      for (var i = 0; i < freqs.length; i++) {
        var osc = ac.createOscillator();
        var gain = ac.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freqs[i], now);
        osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.55, now + 0.5);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      }
      var thud = ac.createOscillator();
      var thudGain = ac.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(90, now + 0.45);
      thud.frequency.exponentialRampToValueAtTime(45, now + 0.75);
      thudGain.gain.setValueAtTime(0.0001, now + 0.45);
      thudGain.gain.exponentialRampToValueAtTime(0.25, now + 0.48);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      thud.connect(thudGain);
      thudGain.connect(ac.destination);
      thud.start(now + 0.45);
      thud.stop(now + 0.85);
      return true;
    } catch (err) {
      return false;
    }
  }

  BOB.register('StrandSting', {
    play: play,
    setMuted: setMuted
  });
})(window.BOB);
