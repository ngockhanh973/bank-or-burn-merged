(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var scan = state.scanPing;
    var cam = state.camera;

    // Expanding golden lantern sonar ping ring
    if (scan.active && scan.alpha > 0.01) {
      var origin = BOB.Camera.worldToScreen(cam, scan.originX, scan.originY);
      var r = scan.radius * cam.zoom;

      ctx.save();
      // Main luminous ring
      ctx.strokeStyle = 'rgba(255, 224, 138, ' + (0.85 * scan.alpha) + ')';
      ctx.lineWidth = 3.2;
      ctx.shadowColor = '#F5B942';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, r, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary inner echo ring
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(91, 232, 165, ' + (0.48 * scan.alpha) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, Math.max(8, r - 24), 0, Math.PI * 2);
      ctx.stroke();

      // Compass ticks along the expanding ring
      ctx.strokeStyle = 'rgba(242, 232, 213, ' + (0.52 * scan.alpha) + ')';
      ctx.lineWidth = 1.5;
      for (var t = 0; t < 16; t++) {
        var a = (t / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(origin.x + Math.cos(a) * (r - 8), origin.y + Math.sin(a) * (r - 8));
        ctx.lineTo(origin.x + Math.cos(a) * (r + 5), origin.y + Math.sin(a) * (r + 5));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Subtle bearing chevron around the ship pointing toward nearest unharvested glint
    var cue = BOB.GlintBeaconCue.getNearestRevealedTarget(state);
    if (cue && cue.dist > 140 && state.mode === 'play') {
      var sp = BOB.Camera.worldToScreen(cam, state.ship.x, state.ship.y);
      var distRing = 104;
      var cx = sp.x + Math.cos(cue.angle) * distRing;
      var cy = sp.y + Math.sin(cue.angle) * distRing;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(cue.angle);
      ctx.fillStyle = '#5BE8A5';
      ctx.strokeStyle = '#0D2024';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(12, 0);
      ctx.lineTo(-7, -7);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  BOB.register('ScanPingRender', {
    render: render
  });
})(window.BOB);
