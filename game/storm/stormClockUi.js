// stormClockUi.js — the sol clock: six sols, one Long Dark.
// The clock is the run's deadline made visible: which sol you are on, how
// long until the next one, how long until the Long Dark ends the run, and
// how far the fog wall has closed. It draws in a rect, or in its default
// slot at the top of the screen when no rect is given.
(function registerStormClockUi(BOB) {
  function defaultRect(state) {
    return { x: 440, y: 8, w: 400, h: 54 };
  }

  function render(ctx, state, rect) {
    var r = rect || defaultRect(state);
    var clock = state.clock || {};
    var sol = clock.sol || 1;
    var remaining = clock.remainingSec || 0;
    var total = clock.totalSec || 720;
    var elapsed = clock.elapsedSec || 0;
    var wall = state.fogWall || {};
    var wallFrac = wall.wallScreenFraction || 0.12;
    var mins = Math.floor(remaining / 60);
    var secs = Math.floor(remaining % 60);
    var countdown = String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
    var progress = total > 0 ? Math.max(0, Math.min(1, elapsed / total)) : 0;

    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 28, 0.82)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#F2E8D5';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SOL ' + sol + ' / 6', r.x + 14, r.y + 22);
    ctx.fillStyle = '#F5B942';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('LONG DARK ' + countdown, r.x + 96, r.y + 23);
    ctx.fillStyle = '#E4572E';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('FOG WALL ' + Math.round(wallFrac * 100) + '%', r.x + 14, r.y + 44);

    var barX = r.x + 150;
    var barW = r.w - 164;
    var barY = r.y + 36;
    ctx.fillStyle = 'rgba(242, 232, 213, 0.18)';
    ctx.fillRect(barX, barY, barW, 8);
    ctx.fillStyle = '#F5B942';
    ctx.fillRect(barX, barY, barW * progress, 8);
    for (var s = 1; s <= 6; s++) {
      var tickX = barX + barW * (s / 6);
      ctx.fillStyle = s <= sol ? '#F5B942' : 'rgba(242, 232, 213, 0.4)';
      ctx.fillRect(tickX - 1, barY - 3, 2, 14);
    }
    ctx.restore();
    return { sol: sol, countdown: countdown, wallFrac: wallFrac };
  }

  function solLabel(state) {
    var clock = state.clock || {};
    return 'SOL ' + (clock.sol || 1) + '/6 — LONG DARK IN ' + Math.max(0, Math.round(clock.remainingSec || 0)) + 'S';
  }

  BOB.register('StormClockUi', {
    render: render,
    solLabel: solLabel,
    defaultRect: defaultRect
  });
})(window.BOB);
