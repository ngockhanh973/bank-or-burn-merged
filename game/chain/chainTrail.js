// chainTrail.js — the visible chain: each find leaves a glowing link
// behind the ship, so the chain is something you SEE, not just a number.
// The trail holds one node per chain level (max 8), each node stamped with
// the find that made it, and the nodes drift, glow and pulse with the
// chain's heat. When the chain breaks, the nodes shatter — the chainBreak
// module owns the shatter; this module owns the living trail.
(function registerChainTrail(BOB) {
  function ensureTrail(state) {
    if (!state.chainTrail) {
      state.chainTrail = { nodes: [], activeCount: 0, wavePhase: 0 };
    }
    return state.chainTrail;
  }

  function update(state, dt) {
    var trail = ensureTrail(state);
    var chain = state.chain || {};
    var level = chain.level || 0;
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    trail.wavePhase = (trail.wavePhase || 0) + step * 2.2;
    trail.activeCount = level;
    var ship = state.ship || {};
    var hold = chain.hold || [];
    while (trail.nodes.length < 8) {
      trail.nodes.push({ x: ship.x || 0, y: ship.y || 0, angle: 0, glow: 0, value: 0, kindId: null });
    }
    for (var i = 0; i < 8; i++) {
      var node = trail.nodes[i];
      var live = i < level;
      var targetGlow = live ? 0.55 + 0.35 * Math.sin(trail.wavePhase - i * 0.55) : 0;
      node.glow += (targetGlow - node.glow) * Math.min(1, step * 6);
      if (live) {
        var find = hold[i] || null;
        node.value = find ? (find.value || 0) : node.value;
        node.kindId = find ? (find.kindId || null) : node.kindId;
        var followX = (ship.x || 0) - Math.cos(ship.angle || 0) * (26 + i * 22);
        var followY = (ship.y || 0) - Math.sin(ship.angle || 0) * (26 + i * 22);
        var sway = Math.sin(trail.wavePhase * 0.8 + i * 1.1) * 6;
        node.x += (followX - node.x) * Math.min(1, step * (5 - i * 0.4));
        node.y += (followY + sway - node.y) * Math.min(1, step * (5 - i * 0.4));
        node.angle = ship.angle || 0;
      }
    }
    return trail;
  }

  function getNodes(state) {
    var trail = ensureTrail(state);
    var level = (state.chain && state.chain.level) || 0;
    return trail.nodes.slice(0, level);
  }

  function nodeCount(state) {
    return (state.chain && state.chain.level) || 0;
  }

  BOB.register('ChainTrail', {
    update: update,
    getNodes: getNodes,
    nodeCount: nodeCount,
    ensureTrail: ensureTrail
  });
})(window.BOB);
