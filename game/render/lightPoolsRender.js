// lightPoolsRender.js — the warm pools: star, lantern, beacons, ember.
// The look of the game is dark space plus warm light, and the light comes
// from exactly four places: the lantern star (upper right, fixed), the
// ship's lantern (moving, pulsing with the chain), the beacons (each
// a small gold pool where it is safe to dock), and a distant ember star
// low-left, so the bottom-left quadrant of the frame is not flat dark.
// This module lays those pools down after the ships and sites are drawn,
// so the light sits on top of the dark — additive, warm, never milky.
(function registerLightPoolsRender(BOB) {
  function render(ctx, state) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (BOB.LanternStar) {
      BOB.LanternStar.drawLanternStar(ctx, state, 1280, 720, state.time || 0);
    }
    var ship = state.ship || {};
    var cam = state.camera || {};
    var toScreen = function (wx, wy) {
      if (BOB.Camera && typeof BOB.Camera.worldToScreen === 'function') {
        try { return BOB.Camera.worldToScreen(state, { x: wx, y: wy }); } catch (err) { /* fall through */ }
      }
      return { x: wx - (cam.x || 0) + 640, y: wy - (cam.y || 0) + 360 };
    };
    var sp = toScreen(ship.x || 0, ship.y || 0);
    if (BOB.LanternLight) {
      BOB.LanternLight.drawLanternLight(ctx, state, sp.x, sp.y);
    }
    var beacons = state.beacons || [];
    for (var i = 0; i < beacons.length; i++) {
      var beacon = beacons[i];
      if (beacon.status === 'doomed') continue;
      var bp = toScreen(beacon.x || 0, beacon.y || 0);
      var intensity = BOB.BeaconLights ? BOB.BeaconLights.getBeaconIntensity(beacon) : 0.85;
      var pool = ctx.createRadialGradient(bp.x, bp.y, 4, bp.x, bp.y, 110);
      pool.addColorStop(0, 'rgba(255, 214, 120, ' + (0.28 * intensity).toFixed(3) + ')');
      pool.addColorStop(1, 'rgba(255, 214, 120, 0)');
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, 110, 0, Math.PI * 2);
      ctx.fill();
    }
    // The ember star: a fixed warm pool low-left, the fourth light.
    // Low alpha, same gold as the lantern — it warms the quadrant
    // without lifting the nebula toward milky.
    var ember = ctx.createRadialGradient(170, 612, 6, 170, 612, 210);
    ember.addColorStop(0, 'rgba(255, 190, 100, 0.10)');
    ember.addColorStop(0.55, 'rgba(255, 170, 80, 0.05)');
    ember.addColorStop(1, 'rgba(255, 170, 80, 0)');
    ctx.fillStyle = ember;
    ctx.beginPath();
    ctx.arc(170, 612, 210, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  BOB.register('LightPoolsRender', {
    render: render
  });
})(window.BOB);
