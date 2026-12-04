// lanternStar.js — the lantern star: the warm wash in the upper right.
// One star does the work of the whole warm half of the palette: a gold
// core, a soft halo, four long rays, and a wash of warm light that falls
// across the upper-right quadrant of the nebula. It is the reason the
// deep blue never reads as cold, and the reason the ship's lantern has
// something to answer to. It never moves — it is the fixed point every
// runner navigates by, the way sailors navigate by the north star.
(function registerLanternStar(BOB) {
  function starPosition(viewW, viewH) {
    return { x: viewW * 0.82, y: viewH * 0.16, r: 26 };
  }

  function drawLanternStar(ctx, state, viewW, viewH, time) {
    var pos = starPosition(viewW, viewH);
    var t = time || 0;
    var pulse = 1 + 0.06 * Math.sin(t * 1.1);
    var r = pos.r * pulse;
    ctx.save();
    var wash = ctx.createRadialGradient(pos.x, pos.y, 4, pos.x, pos.y, viewW * 0.42);
    wash.addColorStop(0, 'rgba(255, 214, 120, 0.30)');
    wash.addColorStop(0.4, 'rgba(245, 185, 66, 0.12)');
    wash.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, viewW, viewH);
    var halo = ctx.createRadialGradient(pos.x, pos.y, 2, pos.x, pos.y, r * 4.2);
    halo.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
    halo.addColorStop(0.25, 'rgba(255, 214, 120, 0.55)');
    halo.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r * 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 236, 170, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pos.x - r * 2.6, pos.y);
    ctx.lineTo(pos.x + r * 2.6, pos.y);
    ctx.moveTo(pos.x, pos.y - r * 2.6);
    ctx.lineTo(pos.x, pos.y + r * 2.6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 214, 120, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pos.x - r * 1.7, pos.y - r * 1.7);
    ctx.lineTo(pos.x + r * 1.7, pos.y + r * 1.7);
    ctx.moveTo(pos.x + r * 1.7, pos.y - r * 1.7);
    ctx.lineTo(pos.x - r * 1.7, pos.y + r * 1.7);
    ctx.stroke();
    ctx.fillStyle = '#FFF3C4';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return pos;
  }

  BOB.register('LanternStar', {
    drawLanternStar: drawLanternStar,
    starPosition: starPosition
  });
})(window.BOB);
