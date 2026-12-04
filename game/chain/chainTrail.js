(function (BOB) {
  'use strict';

  var MAX_LINKS = 8;
  var LINK_SPACING = 34;

  function createTrail(startX, startY) {
    var nodes = [];
    for (var i = 0; i < MAX_LINKS; i++) {
      nodes.push({
        x: startX - (i + 1) * LINK_SPACING,
        y: startY,
        angle: 0,
        glow: 1
      });
    }
    return {
      nodes: nodes,
      activeCount: 1,
      wavePhase: 0
    };
  }

  function resetTrail(trail, shipX, shipY) {
    for (var i = 0; i < trail.nodes.length; i++) {
      trail.nodes[i].x = shipX - (i + 1) * LINK_SPACING;
      trail.nodes[i].y = shipY;
      trail.nodes[i].angle = 0;
    }
  }

  function updateTrail(trail, ship, chainLevel, dt) {
    trail.activeCount = BOB.Math2D.clamp(chainLevel, 1, MAX_LINKS);
    trail.wavePhase += dt * (2.6 + chainLevel * 0.45);

    // Anchor point behind ship stern
    var anchorX = ship.x - Math.cos(ship.angle) * 58;
    var anchorY = ship.y - Math.sin(ship.angle) * 58;

    for (var i = 0; i < MAX_LINKS; i++) {
      var prevX = i === 0 ? anchorX : trail.nodes[i - 1].x;
      var prevY = i === 0 ? anchorY : trail.nodes[i - 1].y;
      var node = trail.nodes[i];

      var dx = node.x - prevX;
      var dy = node.y - prevY;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;

      // Subtle sinusoidal sway orthogonal to ship heading so links feel alive even at rest
      var sway = Math.sin(trail.wavePhase - i * 0.72) * (1.8 + i * 0.45);
      var perpX = -Math.sin(ship.angle) * sway * dt * 14;
      var perpY = Math.cos(ship.angle) * sway * dt * 14;

      var targetX = prevX + (dx / d) * LINK_SPACING + perpX;
      var targetY = prevY + (dy / d) * LINK_SPACING + perpY;

      var pull = 1 - Math.exp(-15 * dt);
      node.x = BOB.Math2D.lerp(node.x, targetX, pull);
      node.y = BOB.Math2D.lerp(node.y, targetY, pull);
      node.angle = Math.atan2(prevY - node.y, prevX - node.x);
      node.glow = 0.72 + 0.28 * Math.sin(trail.wavePhase * 1.4 - i * 0.6);
    }
  }

  BOB.register('ChainTrail', {
    createTrail: createTrail,
    resetTrail: resetTrail,
    updateTrail: updateTrail
  });
})(window.BOB);
