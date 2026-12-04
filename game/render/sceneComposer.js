(function (BOB) {
  'use strict';

  function renderWorldPopupsAndCourse(ctx, state) {
    var cam = state.camera;

    // Plotted click waypoint
    if (state.course.active && state.mode === 'play') {
      var sp = BOB.Camera.worldToScreen(cam, state.ship.x, state.ship.y);
      var wp = BOB.Camera.worldToScreen(cam, state.course.x, state.course.y);
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 185, 66, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(wp.x, wp.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#F5B942';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Floating world payout popups ("FOUND +20 · CHAIN x2")
    var popups = state.findPopups.items;
    for (var i = 0; i < popups.length; i++) {
      var it = popups[i];
      var pt = BOB.Camera.worldToScreen(cam, it.x, it.y);
      var a = BOB.Math2D.clamp(it.life / it.maxLife, 0, 1);

      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.4);
      ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
      var tw = ctx.measureText(it.text).width;
      ctx.fillStyle = 'rgba(11, 34, 38, 0.85)';
      BOB.UiTheme.roundRectPath(ctx, pt.x - tw * 0.5 - 12, pt.y - 14, tw + 24, 28, 8);
      ctx.fill();
      ctx.strokeStyle = it.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = it.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.text, pt.x, pt.y);
      ctx.restore();
    }
  }

  function render(state) {
    var ctx = BOB.CanvasManager.getContext();
    if (!ctx || !state) return;

    BOB.Input.clearRegions();

    // LAYER 1 (FAR): Painterly Nebula + 2 Parallax Star Layers + Ringed Gas Giant Limb + Home Star
    BOB.NebulaBackdrop.render(ctx, state);
    BOB.StarfieldRender.render(ctx, state);
    BOB.PlanetLimbRender.render(ctx, state);

    // LAYER 2 (MID): Focal Distinct World + 3 Drifting Fog Banks + Beacon + Glints
    BOB.WorldRender.render(ctx, state);
    BOB.FogRender.renderBanks(ctx, state);
    BOB.BeaconRender.render(ctx, state);
    BOB.GlintRender.render(ctx, state);

    // LAYER 3 (NEAR): Scan Ping + Chain-Link Trail + Thrust Plume + Hero Ship LV "PALE LANTERN"
    BOB.ScanPingRender.render(ctx, state);
    BOB.ChainRender.render(ctx, state);
    BOB.ThrustPlumeRender.render(ctx, state);
    BOB.ShipRender.render(ctx, state);

    // LAYER 4 (LIGHTING & THREAT GEOMETRY): Warm Lantern Light Pools + Coral-Edged Fog Wall
    BOB.LightPoolsRender.render(ctx, state);
    BOB.FogRender.renderFogWall(ctx, state);

    // World Popups & Plotted Course (only in active flight/stranded so modal & debrief stay razor-clean)
    if (state.mode === 'play') {
      renderWorldPopupsAndCourse(ctx, state);
    }

    // LAYER 5 (UI OVERLAYS BY MODE)
    if (state.mode === 'play') {
      BOB.OneRuleBanner.render(ctx, state);
      BOB.TopBar.render(ctx, state);
      BOB.DecisionBanner.render(ctx, state);
      BOB.FirstMoveHint.render(ctx, state);
      BOB.DiscoveryLogUi.render(ctx, state);
      BOB.ControlsGridUi.render(ctx, state);
    } else if (state.mode === 'map' || state.mode === 'docked') {
      BOB.DecisionModalUi.render(ctx, state);
    } else if (state.mode === 'stranded') {
      BOB.StrandedUi.render(ctx, state);
    } else if (state.mode === 'debrief') {
      BOB.DebriefUi.render(ctx, state);
    } else if (state.mode === 'paused') {
      BOB.OneRuleBanner.render(ctx, state);
      BOB.TopBar.render(ctx, state);
      BOB.PauseUi.render(ctx, state);
    }

    // Feat toast ribbon (non-intrusive)
    if (state.mode === 'play' || state.mode === 'map' || state.mode === 'docked') {
      BOB.TooltipUi.renderFeatToast(ctx, state);
    }
  }

  function invalidateCaches() {
    // Reserved for palette/resolution resets
  }

  BOB.register('SceneComposer', {
    render: render,
    invalidateCaches: invalidateCaches
  });
})(window.BOB);
