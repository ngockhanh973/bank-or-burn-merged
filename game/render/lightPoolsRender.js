(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var cam = state.camera;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Localized Warm Ship Lantern Light Pool (never washes out the spacecraft silhouette)
    var sp = BOB.Camera.worldToScreen(cam, state.ship.x, state.ship.y);
    var lantern = BOB.LanternLight.computeLanternGlow(state);
    var prowX = sp.x + Math.cos(state.ship.angle) * 62;
    var prowY = sp.y + Math.sin(state.ship.angle) * 62;
    var lg = ctx.createRadialGradient(prowX, prowY, 6, prowX, prowY, lantern.radius * 0.72);
    lg.addColorStop(0, 'rgba(255, 224, 138, 0.26)');
    lg.addColorStop(0.45, 'rgba(245, 185, 66, ' + (lantern.alpha * 0.22) + ')');
    lg.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(prowX, prowY, lantern.radius * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // 2. Beacon Warm Light Pool
    var b = state.localBeacon;
    if (b && b.status !== 'swallowed') {
      var bp = BOB.Camera.worldToScreen(cam, b.x, b.y);
      var bInt = BOB.BeaconLights.getBeaconIntensity(b);
      var bg = ctx.createRadialGradient(bp.x, bp.y, 10, bp.x, bp.y, 190);
      bg.addColorStop(0, 'rgba(255, 228, 152, ' + (0.24 * bInt) + ')');
      bg.addColorStop(0.5, 'rgba(245, 185, 66, ' + (0.09 * bInt) + ')');
      bg.addColorStop(1, 'rgba(245, 185, 66, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, 190, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Burn-jump ember burst particles
    var burns = state.burnEffects.particles;
    for (var i = 0; i < burns.length; i++) {
      var p = burns[i];
      var pp = BOB.Camera.worldToScreen(cam, p.x, p.y);
      var a = BOB.Math2D.clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // 4. Sunlit cosmic dust motes drifting across the foreground for speed & spatial depth
    ctx.save();
    for (var m = 0; m < state.debris.length; m++) {
      var d = state.debris[m];
      var tw = 0.65 + 0.35 * Math.sin(d.phase);
      ctx.globalAlpha = d.alpha * tw;
      ctx.fillStyle = d.warm ? '#FFE6B0' : '#B5F2EB';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (state.burnEffects.flashAlpha > 0.01) {
      ctx.fillStyle = 'rgba(255, 218, 128, ' + state.burnEffects.flashAlpha * 0.55 + ')';
      ctx.fillRect(0, 0, BOB.CONST.VIEW_W, BOB.CONST.VIEW_H);
    }
  }

  BOB.register('LightPoolsRender', {
    render: render
  });
})(window.BOB);
