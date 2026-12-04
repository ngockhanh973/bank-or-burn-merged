(function (BOB) {
  'use strict';

  var limbCanvas = null;

  function init() {
    if (typeof document === 'undefined') return;
    limbCanvas = BOB.GasGiantLimb.paintGasGiantLimb();
  }

  function render(ctx, state) {
    if (!limbCanvas) init();

    // 1. Distant Home Lantern Star glowing warmly in upper-right nebula
    var star = BOB.LanternStar.getHomeStarParams(state);
    var corona = ctx.createRadialGradient(star.x, star.y, 4, star.x, star.y, star.coronaRadius);
    corona.addColorStop(0, 'rgba(255, 250, 224, ' + (0.95 * star.intensity) + ')');
    corona.addColorStop(0.18, 'rgba(255, 220, 130, ' + (0.68 * star.intensity) + ')');
    corona.addColorStop(0.52, 'rgba(245, 185, 66, ' + (0.24 * star.intensity) + ')');
    corona.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.coronaRadius, 0, Math.PI * 2);
    ctx.fill();

    // Delicate solar rays
    ctx.save();
    ctx.translate(star.x, star.y);
    ctx.strokeStyle = 'rgba(255, 238, 186, ' + (0.42 * star.intensity) + ')';
    ctx.lineWidth = 1.6;
    var rayL = star.coronaRadius * 0.72;
    ctx.beginPath();
    ctx.moveTo(-rayL, 0);
    ctx.lineTo(rayL, 0);
    ctx.moveTo(0, -rayL * 0.72);
    ctx.lineTo(0, rayL * 0.72);
    ctx.stroke();
    ctx.restore();

    // 2. Hero Ringed Gas-Giant Limb arching across ~25% of the top frame
    if (limbCanvas) {
      var px = BOB.Math2D.clamp(-state.camera.x * 0.04, -36, 36);
      var py = BOB.Math2D.clamp(-state.camera.y * 0.025, -18, 18);
      ctx.drawImage(limbCanvas, px, py);
    }
  }

  BOB.register('PlanetLimbRender', {
    init: init,
    render: render
  });
})(window.BOB);
