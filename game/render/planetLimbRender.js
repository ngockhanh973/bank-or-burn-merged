// planetLimbRender.js — the giant's limb, when the system has one.
// Only a ringed system gets a limb: Brinegate's gold-banded arc sweeps
// the upper right, bigger than the screen, with the rings cutting across
// it. Every other system is a disc, and the disc is WorldRender's job —
// this module draws nothing for them, so the sky stays clean.
(function registerPlanetLimbRender(BOB) {
  function render(ctx, state) {
    var currentId = state.currentSystemId || 'sys-01';
    var current = null;
    var systems = state.systems || [];
    for (var i = 0; i < systems.length; i++) {
      if (systems[i].id === currentId) current = systems[i];
    }
    if (!current || current.archetype !== 'ringed') return;
    BOB.GasGiantLimb.drawGasGiantLimb(ctx, state, 1280, 720, state.time || 0);
  }

  BOB.register('PlanetLimbRender', {
    render: render
  });
})(window.BOB);
