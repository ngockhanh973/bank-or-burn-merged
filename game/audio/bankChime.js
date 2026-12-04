// bankChime.js — the bank chime: the safest sound in the game.
// Banking is the moment the gamble pays off, so it sounds like it: a warm
// major arpeggio — C, E, G, C — each note a little brighter than the last,
// with the top note ringing longest. The chime's length grows with the
// amount banked: a 500-chart bank rings longer than a 30-chart one,
// because it should feel longer.
(function registerBankChime(BOB) {
  var muted = false;

  function getCtx() {
    if (BOB.PingSound && typeof BOB.PingSound.getCtx === 'function') return BOB.PingSound.getCtx();
    return window.__bobAudioCtx || null;
  }

  function setMuted(value) {
    muted = !!value;
  }

  function note(ac, freq, start, dur, vol) {
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  function play(state, amount) {
    if (muted) return false;
    var ac = getCtx();
    if (!ac || ac.state === 'suspended') return false;
    try {
      var banked = typeof amount === 'number' ? amount : 100;
      var stretch = banked >= 500 ? 1.6 : banked >= 250 ? 1.3 : 1;
      var now = ac.currentTime;
      var freqs = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < freqs.length; i++) {
        note(ac, freqs[i], now + i * 0.09 * stretch, 0.5 * stretch, 0.20 - i * 0.02);
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  BOB.register('BankChime', {
    play: play,
    setMuted: setMuted
  });
})(window.BOB);
