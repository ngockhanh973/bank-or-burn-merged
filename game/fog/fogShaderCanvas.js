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
    // The visual band is 1.6x the game fraction, so the wall reads as
    // a mass and not a single thin line: at sol 4 (12%) the band is
    // ~138px of layered fog instead of ~86px of dark-on-dark. The
    // fraction itself — and the FOG WALL % in the top bar — is
    // unchanged; only the paint is wider.
    var band = Math.min(frac * 1.6, 0.34) * Math.min(w, h);
    ctx.save();
    // Three layers, each a wobbled band behind the last: the wall has
    // depth — a dark outer mass, a mid band, a lit inner edge — instead
    // of one flat ribbon with a coral line. The mass is lifted a touch
    // off the #06121C ground so it separates from the nebula behind it.
    var layers = [
      { width: band, alpha: 0.88, c0: 'rgba(14, 34, 48, 0.97)', c1: 'rgba(22, 54, 68, 0.92)', c2: 'rgba(30, 72, 82, 0.55)', phase: 0 },
      { width: band - 26, alpha: 0.55, c0: 'rgba(18, 44, 58, 0.9)', c1: 'rgba(26, 64, 78, 0.85)', c2: 'rgba(36, 84, 94, 0.5)', phase: 1.3 },
      { width: band - 52, alpha: 0.38, c0: 'rgba(22, 54, 68, 0.85)', c1: 'rgba(32, 76, 90, 0.8)', c2: 'rgba(42, 96, 106, 0.45)', phase: 2.6 }
    ];
    for (var l = 0; l < layers.length; l++) {
      var layer = layers[l];
      if (layer.width <= 8) continue;
      var grad = ctx.createLinearGradient(0, 0, layer.width, 0);
      grad.addColorStop(0, layer.c0);
      grad.addColorStop(0.75, layer.c1);
      grad.addColorStop(1, layer.c2);
      ctx.globalAlpha = layer.alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(layer.width, 0);
      for (var y = 0; y <= h; y += 24) {
        var wobble = Math.sin(y * 0.02 + wave * 1.4 + layer.phase) * 14 + Math.sin(y * 0.05 - wave * 0.7 + layer.phase) * 6;
        ctx.lineTo(layer.width + wobble, y);
      }
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    }
    // The leading edge is a coral line with a soft glow behind it, so
    // the wall's front reads at a glance instead of vanishing into
    // the dark mass.
    var edgeAlpha = 0.55 + 0.4 * coral;
    var drawEdge = function (width, alpha) {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#E4572E';
      ctx.lineWidth = width;
      ctx.beginPath();
      for (var y2 = 0; y2 <= h; y2 += 24) {
        var wob2 = Math.sin(y2 * 0.02 + wave * 1.4) * 14 + Math.sin(y2 * 0.05 - wave * 0.7) * 6;
        var px = band + wob2;
        if (y2 === 0) ctx.moveTo(px, y2); else ctx.lineTo(px, y2);
      }
      ctx.stroke();
    };
    drawEdge(11, edgeAlpha * 0.30);
    drawEdge(5, edgeAlpha);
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
    // Chart mode has its own panels; the play-mode fog label would sit
    // under the crew panel. It stays a play-mode element.
    if (state && state.mode === 'chart') return;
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
    var y = h - 40;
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
