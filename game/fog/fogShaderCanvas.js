// fogShaderCanvas.js — the fog, painted as geometry, not weather.
// The fog wall is the game's threat, and a threat must be a SHAPE: a
// hard-edged band with a coral leading edge that closes in from the rim
// of the screen, fraction by fraction, sol by sol. No soft blur, no milky
// wash — the wash is what made the base read like a lagoon. The drifting
// fog banks are the opposite: slow, deep-teal, translucent, so the deep
// space behind them still reads. Two tools, one contrast: the wall is
// danger, the banks are depth.
(function registerFogShaderCanvas(BOB) {
  function drawFogWall(ctx, state, w, h) {
    var wall = state.fogWall || {};
    var frac = wall.wallScreenFraction || 0.12;
    var wave = wall.waveTime || 0;
    var coral = wall.coralPulse || 0;
    if (frac <= 0.02) return;
    var band = frac * Math.min(w, h);
    ctx.save();
    ctx.globalAlpha = 0.88;
    var grad = ctx.createLinearGradient(0, 0, band, 0);
    grad.addColorStop(0, 'rgba(10, 26, 38, 0.97)');
    grad.addColorStop(0.75, 'rgba(16, 42, 54, 0.92)');
    grad.addColorStop(1, 'rgba(22, 58, 66, 0.55)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(band, 0);
    for (var y = 0; y <= h; y += 24) {
      var wobble = Math.sin(y * 0.02 + wave * 1.4) * 14 + Math.sin(y * 0.05 - wave * 0.7) * 6;
      ctx.lineTo(band + wobble, y);
    }
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.55 + 0.4 * coral;
    ctx.strokeStyle = '#E4572E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (var y2 = 0; y2 <= h; y2 += 24) {
      var wob2 = Math.sin(y2 * 0.02 + wave * 1.4) * 14 + Math.sin(y2 * 0.05 - wave * 0.7) * 6;
      var px = band + wob2;
      if (y2 === 0) ctx.moveTo(px, y2); else ctx.lineTo(px, y2);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawFogBank(ctx, bank, state, w, h) {
    if (!bank) return;
    var time = (state && state.time) || 0;
    var cx = bank.x || w * 0.5;
    var cy = bank.y || h * 0.5;
    var r = bank.radius || 260;
    var drift = Math.sin(time * 0.11 + (bank.phase || 0)) * 18;
    var alpha = 0.10 + 0.05 * Math.sin(time * 0.23 + (bank.phase || 0) * 2);
    ctx.save();
    var grad = ctx.createRadialGradient(cx + drift, cy, r * 0.1, cx + drift, cy, r);
    grad.addColorStop(0, 'rgba(28, 74, 84, ' + alpha.toFixed(3) + ')');
    grad.addColorStop(0.6, 'rgba(20, 54, 64, ' + (alpha * 0.6).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(20, 54, 64, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx + drift, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFogFrontLabel(ctx, state, w, h) {
    var front = state.fogFront || {};
    var dist = front.distanceAU;
    if (typeof dist !== 'number') {
      var wall = state.fogWall || {};
      dist = wall.distanceAU || 2.5;
    }
    var sol = (state.clock && state.clock.sol) || 1;
    var text = 'FOG FRONT ' + dist.toFixed(1) + ' AU — CLOSING · SOL ' + sol + '/6';
    ctx.save();
    ctx.font = 'bold 17px system-ui, sans-serif';
    var tw = ctx.measureText(text).width;
    var x = (w - tw) / 2;
    var y = h - 18;
    ctx.fillStyle = 'rgba(8, 20, 28, 0.78)';
    ctx.beginPath();
    ctx.roundRect(x - 12, y - 22, tw + 24, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#FFB347';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  BOB.register('FogShaderCanvas', {
    drawFogWall: drawFogWall,
    drawFogBank: drawFogBank,
    drawFogFrontLabel: drawFogFrontLabel
  });
})(window.BOB);
