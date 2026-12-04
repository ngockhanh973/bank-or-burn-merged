(function (BOB) {
  'use strict';

  function render(ctx, state) {
    var sys = BOB.GameState.getSystemById(state, state.currentSystemId);
    var tex = BOB.WorldTextureCache.getForSystem(sys);
    // Focal world positioned scenically in mid-right background of the system
    var wx = 290;
    var wy = -60;
    var pt = BOB.Camera.worldToScreen(state.camera, wx, wy);
    var scale = (sys.radius / 96) * 1.05;

    // Subtle orbital telemetry ring around the focal world
    ctx.save();
    ctx.strokeStyle = 'rgba(242, 232, 213, 0.18)';
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 185 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    if (tex) {
      var drawSize = 340 * scale;
      ctx.drawImage(tex, pt.x - drawSize * 0.5, pt.y - drawSize * 0.5, drawSize, drawSize);
    }

    // Crisp subtle datasheet label beneath the focal world
    var archLabel = BOB.WorldDatasheets.ARCHETYPE_LABELS[sys.archetype] || '';
    ctx.save();
    ctx.font = '600 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(242, 232, 213, 0.85)';
    ctx.fillText(sys.name.toUpperCase() + ' · FOG T' + sys.currentFogTier + ' (x' + sys.fogMult.toFixed(2) + ')', pt.x, pt.y + 118 * scale);
    ctx.font = '500 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(182, 224, 220, 0.72)';
    ctx.fillText(archLabel, pt.x, pt.y + 134 * scale);
    ctx.restore();
  }

  BOB.register('WorldRender', {
    render: render
  });
})(window.BOB);
