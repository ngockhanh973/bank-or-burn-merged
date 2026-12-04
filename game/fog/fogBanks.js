// fogBanks.js — the banks: three slow clouds that give the sky depth.
// Three fog banks drift across the system, slow and deep-teal, never
// hiding the stars completely. They are depth, not danger — the wall
// is the danger. Each bank has a position, a radius and a phase; the
// shader draws them, this module moves them.
(function registerFogBanks(BOB) {
  function createBanks() {
    return [
      { x: 300, y: 200, radius: 260, phase: 0 },
      { x: 900, y: 480, radius: 320, phase: 2.1 },
      { x: 640, y: 120, radius: 220, phase: 4.2 }
    ];
  }

  function update(state, dt) {
    var banks = state.fogBanks || [];
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    var time = state.time || 0;
    for (var i = 0; i < banks.length; i++) {
      var bank = banks[i];
      bank.x += Math.sin(time * 0.05 + (bank.phase || 0)) * step * 6;
      bank.y += Math.cos(time * 0.04 + (bank.phase || 0)) * step * 4;
      if (bank.x < -320) bank.x = 1600;
      if (bank.x > 1600) bank.x = -320;
    }
    return banks;
  }

  BOB.register('FogBanks', {
    createBanks: createBanks,
    update: update
  });
})(window.BOB);
