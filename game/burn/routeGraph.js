(function (BOB) {
  'use strict';

  function buildGraph(systems) {
    var edges = [];
    var adj = Object.create(null);

    for (var i = 0; i < systems.length; i++) {
      adj[systems[i].id] = [];
    }

    for (var a = 0; a < systems.length; a++) {
      var sA = systems[a];
      var dists = [];
      for (var b = 0; b < systems.length; b++) {
        if (a === b) continue;
        var sB = systems[b];
        var d = BOB.Math2D.dist(sA.mapX, sA.mapY, sB.mapX, sB.mapY);
        dists.push({ id: sB.id, dist: d, index: b });
      }
      dists.sort(function (u, v) {
        return u.dist - v.dist;
      });
      var degree = Math.min(4, dists.length);
      for (var k = 0; k < degree; k++) {
        var nb = dists[k];
        if (adj[sA.id].indexOf(nb.id) === -1) {
          adj[sA.id].push(nb.id);
          adj[nb.id].push(sA.id);
          edges.push({
            from: sA.id,
            to: nb.id,
            dist: nb.dist
          });
        }
      }
    }

    return {
      edges: edges,
      adj: adj
    };
  }

  function findShortestHopCount(graph, fromId, toId) {
    if (fromId === toId) return 0;
    var visited = Object.create(null);
    var queue = [{ id: fromId, hops: 0 }];
    visited[fromId] = true;

    while (queue.length > 0) {
      var cur = queue.shift();
      var nbs = graph.adj[cur.id] || [];
      for (var i = 0; i < nbs.length; i++) {
        var nextId = nbs[i];
        if (nextId === toId) return cur.hops + 1;
        if (!visited[nextId]) {
          visited[nextId] = true;
          queue.push({ id: nextId, hops: cur.hops + 1 });
        }
      }
    }
    return 4;
  }

  BOB.register('RouteGraph', {
    buildGraph: buildGraph,
    findShortestHopCount: findShortestHopCount
  });
})(window.BOB);
