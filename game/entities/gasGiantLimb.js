// gasGiantLimb.js — the ringed giant, as a limb, not a disc.
// Brinegate is bigger than the screen: what you see is its limb — a huge
// arc of gold-banded cloud sweeping across the upper right, with the rings
// cutting across it. The old shot pasted the whole disc in the middle and
// put the beacon on top of it. The fix is geometry: the limb's edge stops
// short of the beacon, and the beacon anchor sits down-left of the disc,
// in clear dark space, with its label in a dark pill. This module owns
// that geometry, so no other module can put the beacon back on the planet.
(function registerGasGiantLimb(BOB) {
  function limbGeometry(viewW, viewH) {
    var cx = viewW * 0.78;
    var cy = -viewH * 0.42;
    var r = viewH * 0.72;
    var edgeY = cy + r;
    return {
      cx: cx,
      cy: cy,
      r: r,
      edgeY: edgeY,
      beaconX: viewW * 0.60,
      beaconY: Math.min(viewH * 0.30, edgeY + 70),
      labelX: viewW * 0.60,
      labelY: Math.min(viewH * 0.30, edgeY + 70) + 46
    };
  }

  function drawGasGiantLimb(ctx, state, viewW, viewH, time) {
    var geo = limbGeometry(viewW, viewH);
    var t = time || 0;
    ctx.save();
    ctx.beginPath();
    ctx.arc(geo.cx, geo.cy, geo.r, 0, Math.PI * 2);
    ctx.clip();
    var bands = ['#4A3A20', '#6B5636', '#8A6F45', '#C9A86A', '#A8814E', '#D8B878'];
    for (var i = 0; i < bands.length; i++) {
      ctx.fillStyle = bands[i];
      var bandH = (geo.r * 2) / bands.length;
      var wobble = Math.sin(t * 0.12 + i * 1.9) * 10;
      ctx.fillRect(geo.cx - geo.r, geo.cy - geo.r + i * bandH + wobble, geo.r * 2, bandH + 2);
    }
    // Terminator along the limb's lower edge: the night side, so the
    // limb reads as a sphere's edge, not a flat poster.
    var night = ctx.createLinearGradient(0, geo.cy + geo.r * 0.2, 0, geo.cy + geo.r);
    night.addColorStop(0, 'rgba(4, 8, 12, 0)');
    night.addColorStop(1, 'rgba(4, 8, 12, 0.55)');
    ctx.fillStyle = night;
    ctx.fillRect(geo.cx - geo.r, geo.cy - geo.r, geo.r * 2, geo.r * 2);
    ctx.globalAlpha = 0.20;
    ctx.fillStyle = '#FFE49E';
    ctx.beginPath();
    ctx.ellipse(geo.cx - geo.r * 0.35, geo.cy + geo.r * 0.55, geo.r * 0.5, geo.r * 0.12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#3A2A14';
    ctx.beginPath();
    ctx.ellipse(geo.cx + geo.r * 0.25, geo.cy + geo.r * 0.75, geo.r * 0.34, geo.r * 0.10, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 201, 126, 0.9)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(geo.cx, geo.cy, geo.r * 1.32, geo.r * 0.26, -0.24, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(geo.cx, geo.cy, geo.r * 1.48, geo.r * 0.30, -0.24, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 228, 158, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(geo.cx, geo.cy, geo.r, Math.PI * 0.28, Math.PI * 0.72);
    ctx.stroke();
    ctx.restore();
    return geo;
  }

  BOB.register('GasGiantLimb', {
    drawGasGiantLimb: drawGasGiantLimb,
    limbGeometry: limbGeometry
  });
})(window.BOB);
