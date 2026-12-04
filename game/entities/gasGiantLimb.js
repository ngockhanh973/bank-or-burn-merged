(function (BOB) {
  'use strict';

  // High-contrast dramatic ringed gas-giant limb taking ~26% of the top frame
  function paintGasGiantLimb() {
    var W = BOB.CONST.VIEW_W;
    var H = 370;
    var c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var ctx = c.getContext('2d');

    var gx = W * 0.52;
    var gy = -345; // sweeping curved planet horizon clearly visible below top bar!
    var R = 570;

    // 1. Crisp luminous atmospheric corona rim behind the giant limb
    var atmo = ctx.createRadialGradient(gx, gy, R * 0.96, gx, gy, R * 1.15);
    atmo.addColorStop(0, 'rgba(130, 234, 232, 0.64)');
    atmo.addColorStop(0.28, 'rgba(245, 198, 108, 0.36)');
    atmo.addColorStop(0.7, 'rgba(38, 118, 134, 0.12)');
    atmo.addColorStop(1, 'rgba(14, 58, 58, 0)');
    ctx.fillStyle = atmo;
    ctx.beginPath();
    ctx.arc(gx, gy, R * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // 2. Back sweep of planetary icy/dust rings
    ctx.save();
    ctx.translate(gx, gy + 72);
    ctx.rotate(0.08);
    ctx.scale(1, 0.24);
    var ringSpecs = [
      { r: R * 1.24, w: 16, c: 'rgba(242, 224, 186, 0.30)' },
      { r: R * 1.32, w: 26, c: 'rgba(245, 196, 108, 0.42)' },
      { r: R * 1.40, w: 9, c: 'rgba(116, 224, 224, 0.36)' },
      { r: R * 1.48, w: 20, c: 'rgba(242, 232, 213, 0.34)' },
      { r: R * 1.56, w: 10, c: 'rgba(218, 152, 74, 0.26)' }
    ];
    for (var ri = 0; ri < ringSpecs.length; ri++) {
      ctx.strokeStyle = ringSpecs[ri].c;
      ctx.lineWidth = ringSpecs[ri].w;
      ctx.beginPath();
      ctx.arc(0, 0, ringSpecs[ri].r, 0.05, Math.PI - 0.05);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Planet disc with deep indigo-teal & amber atmospheric banding
    ctx.save();
    ctx.beginPath();
    ctx.arc(gx, gy, R, 0, Math.PI * 2);
    ctx.clip();

    var bodyGrad = ctx.createLinearGradient(gx - R * 0.72, 20, gx + R * 0.72, 240);
    bodyGrad.addColorStop(0, '#122E46');
    bodyGrad.addColorStop(0.28, '#1E526A');
    bodyGrad.addColorStop(0.56, '#3B7F8C');
    bodyGrad.addColorStop(0.80, '#C78E45');
    bodyGrad.addColorStop(1, '#F5C973');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(0, 0, W, H);

    var bands = [
      { y: 12, h: 28, color: 'rgba(245, 224, 178, 0.30)' },
      { y: 50, h: 24, color: 'rgba(14, 42, 62, 0.46)' },
      { y: 84, h: 30, color: 'rgba(245, 185, 66, 0.30)' },
      { y: 120, h: 26, color: 'rgba(16, 52, 70, 0.48)' },
      { y: 152, h: 22, color: 'rgba(116, 216, 212, 0.34)' },
      { y: 184, h: 18, color: 'rgba(255, 224, 145, 0.42)' }
    ];
    for (var b = 0; b < bands.length; b++) {
      ctx.fillStyle = bands[b].color;
      ctx.beginPath();
      ctx.ellipse(gx, gy + R - 205 + bands[b].y, R * 0.99, bands[b].h, -0.05, 0, Math.PI * 2);
      ctx.fill();
    }

    // Oval cyclone vortices along the gas giant's limb
    for (var e = 0; e < 7; e++) {
      var ex = gx - 330 + e * 110;
      var ey = 105 + (e % 3) * 34;
      ctx.fillStyle = e % 2 === 0 ? 'rgba(255, 228, 168, 0.34)' : 'rgba(16, 52, 68, 0.42)';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 54 + (e % 3) * 16, 11 + (e % 2) * 5, -0.06, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rich terminator crescent on left shoulder
    var term = ctx.createRadialGradient(gx + 290, gy + 150, R * 0.42, gx - 160, gy + 110, R * 1.15);
    term.addColorStop(0, 'rgba(255, 228, 158, 0.22)');
    term.addColorStop(0.55, 'rgba(18, 48, 66, 0.20)');
    term.addColorStop(1, 'rgba(8, 22, 38, 0.72)');
    ctx.fillStyle = term;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();

    // 4. Razor-crisp sunlit atmospheric horizon rim arc
    ctx.strokeStyle = 'rgba(255, 234, 174, 0.90)';
    ctx.lineWidth = 4.2;
    ctx.shadowColor = '#F5B942';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(gx, gy, R - 1, Math.PI * 0.20, Math.PI * 0.78);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 5. Crisp translucent icy foreground ring arc sweeping right across the sky!
    ctx.save();
    ctx.translate(gx - 15, gy + 148);
    ctx.rotate(0.085);
    ctx.scale(1, 0.205);
    var frontRings = [
      { r: R * 1.18, w: 11, c: 'rgba(255, 238, 192, 0.62)' },
      { r: R * 1.26, w: 19, c: 'rgba(245, 196, 102, 0.50)' },
      { r: R * 1.35, w: 6, c: 'rgba(128, 232, 230, 0.48)' },
      { r: R * 1.43, w: 13, c: 'rgba(242, 232, 213, 0.44)' }
    ];
    for (var fi = 0; fi < frontRings.length; fi++) {
      ctx.strokeStyle = frontRings[fi].c;
      ctx.lineWidth = frontRings[fi].w;
      ctx.beginPath();
      ctx.arc(0, 0, frontRings[fi].r, Math.PI * 0.08, Math.PI * 0.92);
      ctx.stroke();
    }
    ctx.restore();

    return c;
  }

  BOB.register('GasGiantLimb', {
    paintGasGiantLimb: paintGasGiantLimb
  });
})(window.BOB);
