(function (BOB) {
  'use strict';

  function playScan() {
    BOB.AudioEngine.playTone(540, 0.34, 'sine', 0.07, 880);
    BOB.AudioEngine.playTone(1080, 0.24, 'triangle', 0.035, 1320);
  }

  function playFind(chainLevel) {
    var base = 420 + (chainLevel || 1) * 62;
    BOB.AudioEngine.playTone(base, 0.22, 'triangle', 0.08, base * 1.25);
    BOB.AudioEngine.playTone(base * 1.5, 0.28, 'sine', 0.05, base * 1.5);
  }

  BOB.register('PingSound', {
    playScan: playScan,
    playFind: playFind
  });
})(window.BOB);
