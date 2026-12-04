(function (BOB) {
  'use strict';

  function drawSingleGoldLink(ctx, x, y, angle, scale, glowAlpha, broken) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    // Warm golden halo around each chain link
    var halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    halo.addColorStop(0, broken ? 'rgba(255, 128, 84, ' + (0.65 * glowAlpha) + ')' : 'rgba(255, 224, 130, ' + (0.62 * glowAlpha) + ')');
    halo.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted interlocking metallic gold link oval with dark edge for crisp contrast
    ctx.strokeStyle = 'rgba(12, 28, 34, 0.82)';
    ctx.lineWidth = 8.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 7.5, 0, broken ? 0.35 : 0, broken ? Math.PI * 1.65 : Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = broken ? '#FF7B54' : '#F5B942';
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 7.5, 0, broken ? 0.35 : 0, broken ? Math.PI * 1.65 : Math.PI * 2);
    ctx.stroke();

    // Specular ivory-gold highlight ridge
    ctx.strokeStyle = broken ? '#FFD6C4' : '#FFF4CC';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -1, 12.5, 6.0, 0, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();

    ctx.restore();
  }

  function render(ctx, state) {
    var cam = state.camera;

    // Stranded breaking chain links & sparks!
    if (state.chainBreak.active) {
      var shards = state.chainBreak.shards;
      for (var s = 0; s < shards.length; s++) {
        var sh = shards[s];
        var spt = BOB.Camera.worldToScreen(cam, sh.x, sh.y);
        ctx.save();
        ctx.globalAlpha = sh.alpha;
        drawSingleGoldLink(ctx, spt.x, spt.y, sh.angle, 1.05, sh.alpha, true);
        ctx.restore();
      }
      var sparks = state.chainBreak.sparks;
      for (var k = 0; k < sparks.length; k++) {
        var sp = sparks[k];
        var kp = BOB.Camera.worldToScreen(cam, sp.x, sp.y);
        var a = BOB.Math2D.clamp(sp.life / sp.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = k % 2 === 0 ? '#FFE49E' : '#FF7B54';
        ctx.beginPath();
        ctx.arc(kp.x, kp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      return;
    }

    // Active chain-link trail: 1 glowing gold link per chain level (x2..x8 vividly trailing!)
    var count = state.chain.level;
    var trail = state.chainTrail;
    var anchorX = state.ship.x - Math.cos(state.ship.angle) * 58;
    var anchorY = state.ship.y - Math.sin(state.ship.angle) * 58;
    var anchorScr = BOB.Camera.worldToScreen(cam, anchorX, anchorY);

    // Connecting luminous gold energy filament between links
    if (count >= 2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.52)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(anchorScr.x, anchorScr.y);
      for (var c = 0; c < count; c++) {
        var np = BOB.Camera.worldToScreen(cam, trail.nodes[c].x, trail.nodes[c].y);
        ctx.lineTo(np.x, np.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    for (var i = count - 1; i >= 0; i--) {
      var node = trail.nodes[i];
      var pt = BOB.Camera.worldToScreen(cam, node.x, node.y);
      var scale = 1.05 - i * 0.04;
      drawSingleGoldLink(ctx, pt.x, pt.y, node.angle, scale, node.glow, false);
    }
  }

  BOB.register('ChainRender', {
    render: render
  });
})(window.BOB);
