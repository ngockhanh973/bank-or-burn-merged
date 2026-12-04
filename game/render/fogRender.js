// fogRender.js — the fog, on screen: banks that drift, a wall that closes.
// Two renders, two threats. The banks drift slow and deep-teal across the
// system — depth, not danger. The wall is the danger: a hard-edged band
// with a coral leading edge, closing in from the left of the screen,
// fraction by fraction, sol by sol, with the FOG FRONT label riding under
// it in a dark pill. The wall is geometry, never a wash: the wash is what
// made the old game read like a lagoon.
(function registerFogRender(BOB) {
  function renderBanks(ctx, state) {
    var banks = state.fogBanks || [];
    for (var i = 0; i < banks.length; i++) {
      BOB.FogShaderCanvas.drawFogBank(ctx, banks[i], state, 1280, 720);
    }
  }

  function renderFogWall(ctx, state) {
    BOB.FogShaderCanvas.drawFogWall(ctx, state, 1280, 720);
    BOB.FogShaderCanvas.drawFogFrontLabel(ctx, state, 1280, 720);
  }

  function render(ctx, state) {
    renderBanks(ctx, state);
    renderFogWall(ctx, state);
  }

  BOB.register('FogRender', {
    render: render,
    renderBanks: renderBanks,
    renderFogWall: renderFogWall
  });
})(window.BOB);
