// sceneComposer.js — the frame, in order.
// One render call draws the whole frame, back to front: deep nebula,
// stars, worlds, the giant's limb, fog banks, glints, beacons, chain,
// ship, plume, scan ping, light pools, fog wall — then the UI for the
// current mode. Play mode gets the top bar, the sol clock, the log and
// the controls; chart mode gets the star chart, the route cards and the
// forecast; the debrief gets the debrief. Every layer is guarded: a
// missing module skips, it never kills the frame.
(function registerSceneComposer(BOB) {
  function call(mod, method, ctx, state, rect) {
    if (!mod || typeof mod[method] !== 'function') return;
    try {
      if (rect) mod[method](ctx, state, rect);
      else mod[method](ctx, state);
    } catch (err) { /* a layer never kills the frame */ }
  }

  function callCtx(mod, method, ctx) {
    if (!mod || typeof mod[method] !== 'function') return;
    try { mod[method](ctx); } catch (err) { /* a layer never kills the frame */ }
  }

  function render(state) {
    var ctx = BOB.CanvasManager ? BOB.CanvasManager.getContext() : null;
    if (!ctx || !state) return;
    ctx.save();
    ctx.clearRect(0, 0, 1280, 720);

    call(BOB.NebulaBackdrop, 'render', ctx, state);
    call(BOB.StarfieldRender, 'render', ctx, state);
    call(BOB.WorldRender, 'render', ctx, state);
    call(BOB.PlanetLimbRender, 'render', ctx, state);
    call(BOB.FogRender, 'renderBanks', ctx, state);
    call(BOB.GlintRender, 'render', ctx, state);
    call(BOB.BeaconRender, 'render', ctx, state);
    call(BOB.ChainRender, 'render', ctx, state);
    call(BOB.ShipRender, 'render', ctx, state);
    call(BOB.ThrustPlumeRender, 'render', ctx, state);
    call(BOB.ScanPingRender, 'render', ctx, state);
    call(BOB.LightPoolsRender, 'render', ctx, state);
    call(BOB.FogRender, 'renderFogWall', ctx, state);

    var mode = state.mode || 'play';
    if (mode === 'debrief') {
      call(BOB.DebriefUi, 'render', ctx, state);
      ctx.restore();
      return;
    }
    if (mode === 'chart') {
      ctx.fillStyle = 'rgba(4, 10, 16, 0.55)';
      ctx.fillRect(0, 0, 1280, 720);
      call(BOB.StarChartUi, 'render', ctx, state, { x: 24, y: 84, w: 620, h: 520 });
      call(BOB.RouteCardsUi, 'render', ctx, state, { x: 664, y: 84, w: 592, h: 300 });
      call(BOB.ForecastPanelUi, 'render', ctx, state, { x: 664, y: 400, w: 592, h: 204 });
      call(BOB.CrewPanelUi, 'render', ctx, state, { x: 24, y: 612, w: 620, h: 96 });
      call(BOB.TopBar, 'render', ctx, state);
      ctx.restore();
      return;
    }
    call(BOB.TopBar, 'render', ctx, state);
    call(BOB.StormClockUi, 'render', ctx, state);
    call(BOB.DiscoveryLogUi, 'render', ctx, state, { x: 16, y: 140, w: 300, h: 172 });
    call(BOB.ControlsGridUi, 'render', ctx, state);
    call(BOB.DockActionsUi, 'render', ctx, state);
    call(BOB.FirstMoveHint, 'render', ctx, state);
    call(BOB.OneRuleBanner, 'render', ctx, state);
    call(BOB.DecisionBanner, 'render', ctx, state);
    call(BOB.TooltipUi, 'render', ctx, state);
    if (state.ship && state.ship.docked) {
      call(BOB.RefitShopUi, 'render', ctx, state, { x: 664, y: 84, w: 592, h: 520 });
    }
    if (state.chainBreak && state.chainBreak.active) {
      call(BOB.StrandedUi, 'render', ctx, state);
    }
    if (state.paused) {
      call(BOB.PauseUi, 'render', ctx, state);
    }
    if (state.decisionOpen) {
      call(BOB.DecisionModalUi, 'render', ctx, state);
    }
    ctx.restore();
  }

  function invalidateCaches() {
    if (BOB.WorldTextureCache) BOB.WorldTextureCache.invalidateCaches();
  }

  BOB.register('SceneComposer', {
    render: render,
    invalidateCaches: invalidateCaches
  });
})(window.BOB);
