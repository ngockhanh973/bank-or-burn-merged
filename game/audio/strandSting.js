(function (BOB) {
  'use strict';

  function playStrand() {
    BOB.AudioEngine.playTone(175, 0.75, 'sawtooth', 0.08, 72);
    BOB.AudioEngine.playTone(118, 0.85, 'triangle', 0.07, 56);
  }

  function playLongDark() {
    BOB.AudioEngine.playTone(140, 1.1, 'sawtooth', 0.07, 52);
  }

  BOB.register('StrandSting', {
    playStrand: playStrand,
    playLongDark: playLongDark
  });
})(window.BOB);
