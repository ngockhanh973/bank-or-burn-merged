(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var ship = state.ship;
    var pt = BOB.Camera.worldToScreen(state.camera, ship.x, ship.y);
    var refitVis = BOB.RefitVisuals.getShipVisualFlags(state.refits);
    var isStranded = state.mode === 'stranded' || state.oil.empty;

    ctx.save();
    ctx.translate(pt.x, pt.y);

    // Subtle spacecraft shadow/aura halo for clean contrast against nebula
    var aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 118);
    aura.addColorStop(0, isStranded ? 'rgba(228, 87, 46, 0.22)' : 'rgba(245, 185, 66, 0.28)');
    aura.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.fill();

    // Rotate into ship heading frame (ship points +X; ~162px long = bold 15-18% hero presence!)
    ctx.save();
    ctx.rotate(ship.angle);

    // 1. Outrigger Lantern-Sail Wings (high-contrast deep navy-slate & burnished antique brass)
    var wingGrad = ctx.createLinearGradient(-44, -64, 34, 64);
    wingGrad.addColorStop(0, '#162F3C');
    wingGrad.addColorStop(0.42, '#2B5666');
    wingGrad.addColorStop(0.75, '#C48A36');
    wingGrad.addColorStop(1, '#1B3A47');

    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = '#0B1D24';
    ctx.lineWidth = 2.4;

    // Port wing
    ctx.beginPath();
    ctx.moveTo(22, -16);
    ctx.lineTo(-22, -62);
    ctx.lineTo(-56, -54);
    ctx.lineTo(-42, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Starboard wing
    ctx.beginPath();
    ctx.moveTo(22, 16);
    ctx.lineTo(-22, 62);
    ctx.lineTo(-56, 54);
    ctx.lineTo(-42, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit brass leading-edge highlight on both wings
    ctx.strokeStyle = '#F5CA6B';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(20, -17);
    ctx.lineTo(-22, -60);
    ctx.moveTo(20, 17);
    ctx.lineTo(-22, 60);
    ctx.stroke();

    // Warm wing-tip brass navigation lamps
    ctx.fillStyle = isStranded ? '#E4572E' : '#FFE49E';
    ctx.beginPath();
    ctx.arc(-26, -57, 4.5, 0, Math.PI * 2);
    ctx.arc(-26, 57, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // 2. Refit Attachments: Tank side-drums & Engine twin nacelles
    if (refitVis.tankTier >= 1) {
      ctx.fillStyle = '#B87E2C';
      ctx.strokeStyle = '#0B1D24';
      ctx.lineWidth = 1.6;
      var drumW = 24 + refitVis.tankTier * 5;
      BOB.UiTheme.roundRectPath(ctx, -32, -33, drumW, 11, 5);
      ctx.fill();
      ctx.stroke();
      BOB.UiTheme.roundRectPath(ctx, -32, 22, drumW, 11, 5);
      ctx.fill();
      ctx.stroke();
    }

    // Twin engine thruster pods at stern
    var podLen = 24 + refitVis.engineTier * 4;
    ctx.fillStyle = '#1E343E';
    ctx.strokeStyle = '#E5BE74';
    ctx.lineWidth = 1.6;
    BOB.UiTheme.roundRectPath(ctx, -62, -24, podLen, 14, 4);
    ctx.fill();
    ctx.stroke();
    BOB.UiTheme.roundRectPath(ctx, -62, 10, podLen, 14, 4);
    ctx.fill();
    ctx.stroke();

    // 3. Sculpted Main Fuselage (high-contrast slate-steel lower + cream upper + antique gold prow)
    var hullGrad = ctx.createLinearGradient(-56, -24, 64, 24);
    hullGrad.addColorStop(0, '#1B3642');
    hullGrad.addColorStop(0.28, '#4E747E');
    hullGrad.addColorStop(0.54, '#EAE0CC');
    hullGrad.addColorStop(0.80, '#D99E3D');
    hullGrad.addColorStop(1, '#F8D47C');

    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = '#0C1E24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(86, 0); // Prow lantern tip
    ctx.quadraticCurveTo(56, -22, 14, -24);
    ctx.lineTo(-48, -20);
    ctx.lineTo(-60, -11);
    ctx.lineTo(-60, 11);
    ctx.lineTo(-48, 20);
    ctx.lineTo(14, 24);
    ctx.quadraticCurveTo(56, 22, 86, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crisp sunlit rim on upper fuselage spine
    ctx.strokeStyle = 'rgba(255, 245, 214, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(78, -2);
    ctx.quadraticCurveTo(48, -19, 12, -21);
    ctx.lineTo(-46, -17);
    ctx.stroke();

    // Hull spine brass keel & panel seams
    ctx.strokeStyle = 'rgba(20, 46, 52, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-54, 0);
    ctx.lineTo(52, 0);
    ctx.moveTo(-14, -22);
    ctx.lineTo(-14, 22);
    ctx.moveTo(22, -21);
    ctx.lineTo(22, 21);
    ctx.stroke();

    // Hull refit armor prow ribs
    if (refitVis.hullTier >= 1) {
      ctx.strokeStyle = '#F5B942';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(46, -18);
      ctx.quadraticCurveTo(72, -10, 84, 0);
      ctx.quadraticCurveTo(72, 10, 46, 18);
      ctx.stroke();
    }

    // 4. Illuminated Bridge Canopy (luminous cyan-emerald glass with highlight)
    var glassGrad = ctx.createLinearGradient(8, -11, 32, 11);
    glassGrad.addColorStop(0, '#C8FFF0');
    glassGrad.addColorStop(0.45, '#4CC9B8');
    glassGrad.addColorStop(1, '#12464C');
    ctx.fillStyle = glassGrad;
    ctx.strokeStyle = '#F5B942';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(16, 0, 20, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glass specular crescent
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.beginPath();
    ctx.ellipse(20, -3.5, 9, 3.2, -0.12, 0, Math.PI * 2);
    ctx.fill();

    // 5. Scanner Refit Dorsal Astrolabe Dish
    if (refitVis.scannerTier >= 1) {
      ctx.strokeStyle = '#FFE49E';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-18, 0, 9 + refitVis.scannerTier * 2.5, -Math.PI * 0.65, Math.PI * 0.65);
      ctx.stroke();
    }

    // 6. Signature Glowing Lantern Prow Cage (the ship IS the "Pale Lantern")
    var lanternGlow = ctx.createRadialGradient(66, 0, 2, 66, 0, 28);
    if (isStranded) {
      lanternGlow.addColorStop(0, '#FFB899');
      lanternGlow.addColorStop(0.4, 'rgba(228, 87, 46, 0.72)');
      lanternGlow.addColorStop(1, 'rgba(228, 87, 46, 0)');
    } else {
      lanternGlow.addColorStop(0, '#FFFFFF');
      lanternGlow.addColorStop(0.32, '#FFE8A6');
      lanternGlow.addColorStop(0.7, 'rgba(245, 185, 66, 0.52)');
      lanternGlow.addColorStop(1, 'rgba(245, 185, 66, 0)');
    }
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(66, 0, 28, 0, Math.PI * 2);
    ctx.fill();

    // Brass lantern cage bars at prow
    ctx.fillStyle = isStranded ? '#E4572E' : '#FFF4CC';
    ctx.beginPath();
    ctx.ellipse(66, 0, 11, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#C98A2B';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.restore(); // exit ship rotation

    // 7. Huge Gold Chain Multiplier Badge right on/above the ship (geometry + unmistakable readability)
    var chainLvl = state.chain.level;
    var badgeText = 'x' + chainLvl;
    var isDangerChain = chainLvl >= 5;
    var bx = -8;
    var by = -78;

    ctx.save();
    ctx.font = '900 32px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (state.mode === 'stranded' && state.chainBreak.active) {
      // Cracking red xN badge when stranded
      ctx.fillStyle = 'rgba(228, 87, 46, 0.94)';
      ctx.shadowColor = '#E4572E';
      ctx.shadowBlur = 16;
      ctx.fillText('x' + state.chainBreak.brokenLevel + ' BROKEN', bx, by);
    } else {
      // Soft halo pill behind the huge gold xN
      ctx.fillStyle = 'rgba(12, 34, 38, 0.76)';
      BOB.UiTheme.roundRectPath(ctx, bx - 38, by - 22, 76, 40, 12);
      ctx.fill();
      ctx.strokeStyle = isDangerChain ? '#FFE49E' : '#F5B942';
      ctx.lineWidth = isDangerChain ? 2.4 : 1.6;
      ctx.stroke();

      ctx.shadowColor = '#F5B942';
      ctx.shadowBlur = isDangerChain ? 18 : 10;
      ctx.fillStyle = isDangerChain ? '#FFF0BA' : '#F5B942';
      ctx.fillText(badgeText, bx, by - 1);
    }

    // Crisp vessel name plate beneath hull
    ctx.shadowBlur = 0;
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(242, 232, 213, 0.88)';
    ctx.fillText(ship.name, 0, 68);
    ctx.restore();

    ctx.restore();
  }

  BOB.register('ShipRender', {
    render: render
  });
})(window.BOB);
