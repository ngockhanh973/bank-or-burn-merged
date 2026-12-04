// controlsGridUi.js — the controls, in a 3x3 grid, bottom right.
// Nine keys, three rows of three: thrust, turn, brake, scan, dock, bank,
// chart, jump, time-skip. Small text (13px) because it is reference, not
// the game — it reads at full size and is allowed to be texture when
// shrunk. The grid never moves and never grows: the scene is the game,
// this is the manual.
(function registerControlsGridUi(BOB) {
  var CONTROLS = [
    ['W / ↑', 'THRUST'],
    ['A D', 'TURN'],
    ['S / ↓', 'BRAKE'],
    ['SPACE', 'SCAN'],
    ['F', 'DOCK'],
    ['B', 'BANK'],
    ['M', 'CHART'],
    ['1-3', 'JUMP'],
    ['T', 'TIME-SKIP']
  ];

  function getState(state) {
    if (state) return state;
    if (BOB.Loop && typeof BOB.Loop.getState === 'function') {
      try { return BOB.Loop.getState(); } catch (err) { return null; }
    }
    return null;
  }

  function render(ctx, state) {
    state = getState(state);
    if (!state) return;
    var x = 1280 - 16 - 340;
    var y = 720 - 16 - 110;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 28, 0.72)';
    ctx.beginPath();
    ctx.roundRect(x, y, 340, 110, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
    for (var i = 0; i < CONTROLS.length; i++) {
      var col = i % 3;
      var row = Math.floor(i / 3);
      var cx = x + 12 + col * 112;
      var cy = y + 20 + row * 34;
      ctx.fillStyle = '#F5B942';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(CONTROLS[i][0], cx, cy);
      ctx.fillStyle = 'rgba(242, 232, 213, 0.75)';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(CONTROLS[i][1], cx, cy + 14);
    }
    ctx.restore();
  }

  BOB.register('ControlsGridUi', {
    render: render,
    CONTROLS: CONTROLS
  });
})(window.BOB);
