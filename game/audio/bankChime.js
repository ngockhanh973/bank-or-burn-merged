(function (BOB) {
  'use strict';

  function playBank() {
    BOB.AudioEngine.playTone(392, 0.35, 'triangle', 0.08);
    BOB.AudioEngine.playTone(523.25, 0.42, 'sine', 0.07);
    BOB.AudioEngine.playTone(659.25, 0.5, 'sine', 0.06);
  }

  function playRefit() {
    BOB.AudioEngine.playTone(466, 0.2, 'triangle', 0.07, 698);
  }

  function playJump() {
    BOB.AudioEngine.playTone(220, 0.4, 'sawtooth', 0.05, 580);
  }

  function playVictory() {
    BOB.AudioEngine.playTone(523.25, 0.65, 'triangle', 0.09);
    BOB.AudioEngine.playTone(659.25, 0.72, 'sine', 0.08);
    BOB.AudioEngine.playTone(783.99, 0.85, 'sine', 0.07);
  }

  BOB.register('BankChime', {
    playBank: playBank,
    playRefit: playRefit,
    playJump: playJump,
    playVictory: playVictory
  });
})(window.BOB);
