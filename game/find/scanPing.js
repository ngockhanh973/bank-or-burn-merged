// scanPing.js — the scan: one ping, and the dark gives up its secrets.
// SPACE sends a ping: a gold ring that expands from the ship to the
// scan radius — 520 base, +15/30/50% by scanner refit, +50% on the
// last sol from the Scanner's "Night Owl" trait. Every unrevealed site
// inside the ring lights up: revealed, named, ready to fly to. The
// ping costs 1.3 seconds of cooldown — 1.5x that in fog tiers 4–5,
// where the Navigator's fear makes the scan slow. The ping is the
// game's verb for looking, and looking is how a run begins.
(function registerScanPing(BOB) {
  function scanRadiusFor(state) {
    var base = 520;
    var mult = 1;
    if (state.refits && state.refits.tiers) {
      var tier = state.refits.tiers.scanner || 0;
      if (tier === 1) mult = 1.25;
      else if (tier === 2) mult = 1.5;
      else if (tier >= 3) mult = 2.0;
    }
    var sol = (state.clock && state.clock.sol) || 1;
    if (BOB.CrewTraits && typeof BOB.CrewTraits.scanRadiusMult === 'function') {
      try { mult *= BOB.CrewTraits.scanRadiusMult(state); } catch (err) { /* trait is best-effort */ }
    } else if (sol >= 6 && state.crew) {
      var members = state.crew.members || [];
      for (var i = 0; i < members.length; i++) {
        if (members[i].id === 'scanner') mult *= 1.5;
      }
    }
    return Math.round(base * mult);
  }

  function cooldownFor(state) {
    var base = 1.3;
    var tier = 1;
    if (state.systems && state.currentSystemId) {
      for (var i = 0; i < state.systems.length; i++) {
        if (state.systems[i].id === state.currentSystemId) tier = state.systems[i].currentFogTier || 1;
      }
    }
    if (BOB.CrewTraits && typeof BOB.CrewTraits.scanCooldownMult === 'function') {
      try { return base * BOB.CrewTraits.scanCooldownMult(state, tier); } catch (err) { /* trait is best-effort */ }
    }
    if (tier >= 4 && state.crew) return base * 1.5;
    return base;
  }

  function startPing(state) {
    var ping = state.scanPing || {};
    if ((ping.cooldown || 0) > 0) return false;
    var ship = state.ship || {};
    var radius = scanRadiusFor(state);
    ping.active = true;
    ping.radius = 0;
    ping.maxRadius = radius;
    ping.originX = ship.x || 0;
    ping.originY = ship.y || 0;
    ping.alpha = 0.85;
    ping.cooldown = cooldownFor(state);
    ping.totalPings = (ping.totalPings || 0) + 1;
    ping.highlightedSiteIds = [];
    var sites = state.activeSystemSites || [];
    for (var i = 0; i < sites.length; i++) {
      var site = sites[i];
      if (site.harvested) continue;
      var dx = (ship.x || 0) - (site.x || 0);
      var dy = (ship.y || 0) - (site.y || 0);
      if (dx * dx + dy * dy <= radius * radius) {
        site.revealed = true;
        ping.highlightedSiteIds.push(site.id);
      }
    }
    if (sites.length) {
      var best = null;
      var bestD = Infinity;
      for (var j = 0; j < sites.length; j++) {
        if (sites[j].harvested) continue;
        var ddx = (ship.x || 0) - (sites[j].x || 0);
        var ddy = (ship.y || 0) - (sites[j].y || 0);
        var d = ddx * ddx + ddy * ddy;
        if (d < bestD) { bestD = d; best = sites[j]; }
      }
      if (best) {
        ping.bearingAngle = Math.atan2(best.y - (ship.y || 0), best.x - (ship.x || 0));
      }
    }
    state.scanPing = ping;
    return true;
  }

  function update(state, dt) {
    var ping = state.scanPing || {};
    var step = typeof dt === 'number' && dt > 0 ? dt : 0.016;
    if ((ping.cooldown || 0) > 0) ping.cooldown = Math.max(0, ping.cooldown - step);
    if (!ping.active) return ping;
    ping.radius = (ping.radius || 0) + step * 620;
    ping.alpha = Math.max(0, 0.85 * (1 - (ping.radius || 0) / (ping.maxRadius || 520)));
    if ((ping.radius || 0) >= (ping.maxRadius || 520)) {
      ping.active = false;
      ping.alpha = 0;
    }
    return ping;
  }

  BOB.register('ScanPing', {
    startPing: startPing,
    update: update,
    scanRadiusFor: scanRadiusFor,
    cooldownFor: cooldownFor
  });
})(window.BOB);
