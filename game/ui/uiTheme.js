(function (BOB) {
  'use strict';

  function roundRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r || 8, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawGlassCard(ctx, x, y, w, h, opts) {
    var o = opts || {};
    ctx.save();
    roundRectPath(ctx, x, y, w, h, o.radius || 10);
    ctx.fillStyle = o.fill || BOB.CONST.PALETTE.panelGlass;
    ctx.fill();
    ctx.strokeStyle = o.stroke || BOB.CONST.PALETTE.panelBorder;
    ctx.lineWidth = o.lineWidth || 1.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawParchmentCard(ctx, x, y, w, h, opts) {
    var o = opts || {};
    ctx.save();
    roundRectPath(ctx, x, y, w, h, o.radius || 10);
    var grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#F7EFE0');
    grad.addColorStop(1, '#E8DAC0');
    ctx.fillStyle = o.fill || grad;
    ctx.fill();
    ctx.strokeStyle = o.stroke || '#C9963A';
    ctx.lineWidth = o.lineWidth || 2.0;
    ctx.stroke();
    ctx.restore();
  }

  function drawButton(ctx, rect, label, styleOpts, id, onClick, meta) {
    var o = styleOpts || {};
    var p = BOB.Input.pointer;
    var hovered = BOB.Math2D.pointInRect(p.x, p.y, rect);
    var disabled = !!o.disabled;

    ctx.save();
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, o.radius || 9);

    if (disabled) {
      ctx.fillStyle = 'rgba(26, 48, 52, 0.72)';
      ctx.strokeStyle = 'rgba(130, 160, 162, 0.35)';
    } else if (o.variant === 'gold') {
      var gg = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
      gg.addColorStop(0, hovered ? '#FFE38A' : '#F8C959');
      gg.addColorStop(1, hovered ? '#E5A332' : '#D99326');
      ctx.fillStyle = gg;
      ctx.strokeStyle = '#FFF3CC';
    } else if (o.variant === 'coral') {
      ctx.fillStyle = hovered ? '#F26B41' : '#D94F2A';
      ctx.strokeStyle = '#FFC2A8';
    } else {
      ctx.fillStyle = hovered ? 'rgba(32, 92, 94, 0.94)' : 'rgba(18, 62, 66, 0.90)';
      ctx.strokeStyle = hovered ? '#FFE49E' : '#5BE8A5';
    }

    ctx.fill();
    ctx.lineWidth = hovered && !disabled ? 2.2 : 1.5;
    ctx.stroke();

    ctx.font = o.font || '800 14px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = disabled
      ? 'rgba(190, 208, 206, 0.5)'
      : o.variant === 'gold'
      ? '#142426'
      : '#FFF9EC';
    ctx.fillText(label, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + (o.subLabel ? -7 : 0));

    if (o.subLabel) {
      ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = o.variant === 'gold' ? '#2B3E3E' : 'rgba(242, 232, 213, 0.85)';
      ctx.fillText(o.subLabel, rect.x + rect.w * 0.5, rect.y + rect.h * 0.5 + 10);
    }
    ctx.restore();

    if (!disabled && id && onClick) {
      BOB.Input.registerRegion(id, rect, onClick, meta);
    }
  }

  function drawWrappedText(ctx, text, x, y, maxW, lineH) {
    var words = (text || '').split(' ');
    var line = '';
    var cy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = words[i];
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, cy);
      cy += lineH;
    }
    return cy;
  }

  BOB.register('UiTheme', {
    roundRectPath: roundRectPath,
    drawGlassCard: drawGlassCard,
    drawParchmentCard: drawParchmentCard,
    drawButton: drawButton,
    drawWrappedText: drawWrappedText
  });
})(window.BOB);
