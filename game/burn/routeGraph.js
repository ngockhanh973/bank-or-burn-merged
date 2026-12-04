// routeGraph.js — the graph: 24 systems, 57 edges, one shortest path.
// The shoal is a graph, not a list: each system joins its three nearest
// neighbours, and the edges are the routes the ship can fly without
// burning charts. The graph answers two questions: who is next to whom,
// and what is the shortest path between any two systems. The chart draws
// the edges; the route planner reads the neighbours; the rivals fly the
// paths.
(function registerRouteGraph(BOB) {
  function buildGraph(systems) {
    var edges = [];
    var seen = {};
    function key(a, b) { return a < b ? a + '>' + b : b + '>' + a; }
    function addEdge(a, b) {
      var k = key(a, b);
      if (a === b || seen[k]) return;
      seen[k] = true;
      edges.push({ from: a, to: b });
    }
    for (var i = 0; i < systems.length; i++) {
      var scored = [];
      for (var j = 0; j < systems.length; j++) {
        if (i === j) continue;
        var dx = systems[i].mapX - systems[j].mapX;
        var dy = systems[i].mapY - systems[j].mapY;
        scored.push({ id: systems[j].id, d: dx * dx + dy * dy });
      }
      scored.sort(function (a, b) { return a.d - b.d; });
      for (var k = 0; k < 3; k++) addEdge(systems[i].id, scored[k].id);
    }
    var adj = {};
    for (var e = 0; e < edges.length; e++) {
      (adj[edges[e].from] = adj[edges[e].from] || []).push(edges[e].to);
      (adj[edges[e].to] = adj[edges[e].to] || []).push(edges[e].from);
    }
    return { edges: edges, adj: adj };
  }

  function neighbors(graph, systemId) {
    return (graph.adj && graph.adj[systemId]) || [];
  }

  function pathBetween(graph, from, to) {
    if (from === to) return [from];
    var prev = {};
    var queue = [from];
    prev[from] = null;
    while (queue.length) {
      var cur = queue.shift();
      var nexts = neighbors(graph, cur);
      for (var i = 0; i < nexts.length; i++) {
        if (!(nexts[i] in prev)) {
          prev[nexts[i]] = cur;
          if (nexts[i] === to) {
            var path = [to];
            var node = cur;
            while (node) { path.unshift(node); node = prev[node]; }
            return path;
          }
          queue.push(nexts[i]);
        }
      }
    }
    return [from, to];
  }

  BOB.register('RouteGraph', {
    buildGraph: buildGraph,
    neighbors: neighbors,
    pathBetween: pathBetween
  });
})(window.BOB);
