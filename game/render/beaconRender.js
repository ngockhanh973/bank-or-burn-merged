(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var b = state.localBeacon;
    if (!b) return;
    var pt = BOB.Camera.worldToScreen(state.camera, b.x, b.y);
    var spec = BOB.BeaconEntity.getBeaconVisualSpec(b);
    var intensity = BOB.BeaconLights.getBeaconIntensity(b);

    ctx.save();
    ctx.translate(pt.x, pt.y);

    if (b.status === 'swallowed') {
      // Dark dead silhouette when beacon has been swallowed by fog
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#2A3F44';
      ctx.beginPath();
      ctx.moveTo(0, -spec.spireH);
      ctx.lineTo(14, 18);
      ctx.lineTo(-14, 18);
      ctx.closePath();
      ctx.fill();
      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = BOB.CONST.PALETTE.coralBright;
      ctx.textAlign = 'center';
      ctx.fillText(b.name.toUpperCase() + ' — SWALLOWED', 0, 38);
      ctx.restore();
      return;
    }

    // 1. Rotating warm lighthouse searchlight cones
    for (var beam = 0; beam < 2; beam++) {
      ctx.save();
      ctx.rotate(b.beamAngle + beam * Math.PI);
      var bGrad = ctx.createLinearGradient(0, 0, 210, 0);
      bGrad.addColorStop(0, 'rgba(255, 226, 148, ' + (0.34 * intensity) + ')');
      bGrad.addColorStop(0.55, 'rgba(245, 185, 66, ' + (0.14 * intensity) + ')');
      bGrad.addColorStop(1, 'rgba(245, 185, 66, 0)');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(210, -48);
      ctx.lineTo(210, 48);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. Docking ring perimeter
    var pulseR = BOB.CONST.BEACON_DOCK_RADIUS * (0.96 + 0.04 * Math.sin(b.pulsePhase));
    ctx.strokeStyle = state.ship.nearBeacon
      ? 'rgba(255, 232, 148, 0.85)'
      : 'rgba(245, 185, 66, 0.36)';
    ctx.lineWidth = state.ship.nearBeacon ? 2.4 : 1.4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Architectural orbital beacon hull (brass & cream spire + outer docking ring)
    ctx.strokeStyle = '#E6C27A';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, spec.ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Pylons connecting ring to core
    for (var p = 0; p < spec.pylons; p++) {
      var a = (p / spec.pylons) * Math.PI * 2 + b.beamAngle * 0.25;
      ctx.strokeStyle = '#9BC2BE';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * spec.ringR, Math.sin(a) * spec.ringR);
      ctx.stroke();
    }

    // Tapered lighthouse spire
    var spireGrad = ctx.createLinearGradient(-16, -spec.spireH, 16, 26);
    spireGrad.addColorStop(0, '#FFF0C4');
    spireGrad.addColorStop(0.45, '#D8A348');
    spireGrad.addColorStop(1, '#365860');
    ctx.fillStyle = spireGrad;
    ctx.beginPath();
    ctx.moveTo(0, -spec.spireH);
    ctx.lineTo(13, -10);
    ctx.lineTo(17, 22);
    ctx.lineTo(-17, 22);
    ctx.lineTo(-13, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#F2E8D5';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Glowing lantern core dome
    var coreG = ctx.createRadialGradient(0, -18, 2, 0, -18, 24);
    coreG.addColorStop(0, '#FFFFFF');
    coreG.addColorStop(0.35, '#FFE49E');
    coreG.addColorStop(0.7, 'rgba(245, 185, 66, 0.45)');
    coreG.addColorStop(1, 'rgba(245, 185, 66, 0)');
    ctx.fillStyle = coreG;
    ctx.beginPath();
    ctx.arc(0, -18, 24, 0, Math.PI * 2);
    ctx.fill();

    // 4. Crisp Beacon Tag + Bank/Dock Callout
    var label = b.name.toUpperCase() + ' BEACON';
    var sub =
      state.ship.nearBeacon
        ? 'PRESS [F] TO DOCK & BANK +' + BOB.Math2D.formatNumber(state.chain.totalHoldValue)
        : state.chain.totalHoldValue > 0
        ? 'DOCK (F) TO BANK +' + BOB.Math2D.formatNumber(state.chain.totalHoldValue) + ' SAFE'
        : 'BEACON · REFUEL & REFIT';

    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    var w1 = ctx.measureText(label).width;
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    var w2 = ctx.measureText(sub).width;
    var boxW = Math.max(w1, w2) + 20;

    ctx.fillStyle = 'rgba(13, 36, 40, 0.88)';
    BOB.UiTheme.roundRectPath(ctx, -boxW * 0.5, 34, boxW, 38, 7);
    ctx.fill();
    ctx.strokeStyle = state.ship.nearBeacon ? '#FFE49E' : 'rgba(245, 185, 66, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFE49E';
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(label, 0, 49);
    ctx.fillStyle = state.ship.nearBeacon ? '#A6FFD4' : '#F2E8D5';
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(sub, 0, 64);

    ctx.restore();
  }

  BOB.register('BeaconRender', {
    render: render
  });
})(window.BOB);
