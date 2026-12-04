// shipRender.js — the PALE LANTERN, greebled, not toy-like.
// The old ship was a flat triangle with a glow: a toy. This one is a
// working boat: a tapered nose, hull plates with seams, a gold lantern
// housing on the spine, three thruster heat vents at the stern, and a
// cast rim-shadow underneath so it sits IN the scene instead of ON it.
// Refits show: tank pods under the hull, a sensor ring, longer thruster
// cones. The lantern light pools around it, and the chain's glow rides
// the hull — a bigger chain burns brighter on the metal.
(function registerShipRender(BOB) {
  function render(ctx, state) {
    var ship = state.ship || {};
    var cam = state.camera || {};
    var toScreen = function (wx, wy) {
      if (BOB.Camera && typeof BOB.Camera.worldToScreen === 'function') {
        try { return BOB.Camera.worldToScreen(state, { x: wx, y: wy }); } catch (err) { /* fall through */ }
      }
      return { x: wx - (cam.x || 0) + 640, y: wy - (cam.y || 0) + 360 };
    };
    var p = toScreen(ship.x || 0, ship.y || 0);
    var angle = ship.angle || 0;
    var thrusting = !!ship.thrusting;
    var level = (state.chain && state.chain.level) || 0;
    var refits = state.refits || {};
    var tiers = refits.tiers || { engine: 0, tank: 0, scanner: 0, hull: 0 };
    var rim = BOB.LanternLight ? BOB.LanternLight.rimColor(state) : '#F5B942';

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    // The lantern's own light pool, behind the hull: the ship sits in
    // gold, so the dark hull reads against dark space instead of
    // vanishing into it.
    var glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 84);
    glow.addColorStop(0, 'rgba(245, 185, 66, 0.22)');
    glow.addColorStop(0.55, 'rgba(245, 185, 66, 0.08)');
    glow.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 84, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#02060A';
    ctx.beginPath();
    ctx.ellipse(-2, 8, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#33505F';
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(18, -13);
    ctx.lineTo(-30, -15);
    ctx.lineTo(-38, -8);
    ctx.lineTo(-38, 8);
    ctx.lineTo(-30, 15);
    ctx.lineTo(18, 13);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8FB8C8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Rim light on the lantern side: a gold edge the eye catches first.
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(18, -13);
    ctx.lineTo(-30, -15);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(58, 74, 85, 0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(18, -13);
    ctx.lineTo(10, 13);
    ctx.moveTo(-6, -14);
    ctx.lineTo(-12, 14);
    ctx.moveTo(-26, -14);
    ctx.lineTo(-30, 14);
    ctx.stroke();
    ctx.fillStyle = '#2A3844';
    ctx.fillRect(6, -8, 14, 16);
    ctx.fillStyle = '#6E8FA8';
    ctx.fillRect(8, -6, 10, 3);
    ctx.fillRect(8, 3, 10, 3);
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.arc(2, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3C4';
    ctx.beginPath();
    ctx.arc(2, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(38, -4);
    ctx.lineTo(44, 0);
    ctx.lineTo(38, 4);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#0E1418';
    ctx.fillRect(-40, -11, 5, 5);
    ctx.fillRect(-40, -2, 5, 5);
    ctx.fillRect(-40, 7, 5, 5);
    if (thrusting) {
      var heat = 0.6 + 0.4 * Math.sin((state.time || 0) * 31);
      ctx.fillStyle = 'rgba(255, 179, 71, ' + heat.toFixed(2) + ')';
      ctx.fillRect(-45, -11, 5, 5);
      ctx.fillRect(-45, -2, 5, 5);
      ctx.fillRect(-45, 7, 5, 5);
    }
    if (tiers.tank > 0) {
      ctx.fillStyle = '#4EA8A2';
      for (var t = 0; t < tiers.tank; t++) {
        ctx.beginPath();
        ctx.arc(-14 + t * 12, 17, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (tiers.scanner > 0) {
      ctx.strokeStyle = 'rgba(127, 224, 138, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 52 + tiers.scanner * 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (tiers.engine > 0) {
      ctx.strokeStyle = '#FFB347';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-40, -8);
      ctx.lineTo(-40 - 6 * tiers.engine, -8);
      ctx.moveTo(-40, 8);
      ctx.lineTo(-40 - 6 * tiers.engine, 8);
      ctx.stroke();
    }
    if (level > 0) {
      ctx.globalAlpha = 0.25 + 0.06 * level;
      ctx.strokeStyle = '#F5B942';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 48, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    if (ship.docked && ship.dockedBeaconId) {
      ctx.save();
      ctx.font = 'bold 14px system-ui, sans-serif';
      var label = 'DOCKED — ' + String(ship.dockedBeaconId).toUpperCase();
      var tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(8, 20, 28, 0.82)';
      ctx.beginPath();
      ctx.roundRect(p.x - tw / 2 - 10, p.y + 44, tw + 20, 26, 7);
      ctx.fill();
      ctx.fillStyle = '#7FE08A';
      ctx.fillText(label, p.x - tw / 2, p.y + 62);
      ctx.restore();
    }
  }

  BOB.register('ShipRender', {
    render: render
  });
})(window.BOB);
