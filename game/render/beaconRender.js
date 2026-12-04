// beaconRender.js — the beacons, in clear dark space, with dark-pill labels.
// A beacon is a lamp on a post: a warm gold glow, a lit spire, and a label
// in a dark translucent pill — name, fog tier, doom sol — that reads at
// full size. The label never sits on the planet: for Brinegate the beacon
// anchor comes from the limb geometry, down-left of the disc edge, in
// clear space. A doomed beacon is dark; a threatened one flickers. The
// home beacon burns steady, because the run depends on it.
(function registerBeaconRender(BOB) {
  function render(ctx, state) {
    var beacons = state.beacons || [];
    var cam = state.camera || {};
    var time = state.time || 0;
    var toScreen = function (wx, wy) {
      if (BOB.Camera && typeof BOB.Camera.worldToScreen === 'function') {
        try { return BOB.Camera.worldToScreen(state, { x: wx, y: wy }); } catch (err) { /* fall through */ }
      }
      return { x: wx - (cam.x || 0) + 640, y: wy - (cam.y || 0) + 360 };
    };
    var limbGeo = null;
    if (state.currentSystemId === 'sys-03' && BOB.GasGiantLimb) {
      limbGeo = BOB.GasGiantLimb.limbGeometry(1280, 720);
    }
    for (var i = 0; i < beacons.length; i++) {
      var beacon = beacons[i];
      var p = toScreen(beacon.x || 0, beacon.y || 0);
      if (beacon.id === 'brinegate' && limbGeo) {
        p = { x: limbGeo.beaconX, y: limbGeo.beaconY };
      }
      if (p.x < -120 || p.x > 1400 || p.y < -120 || p.y > 840) continue;
      var intensity = BOB.BeaconLights ? BOB.BeaconLights.getBeaconIntensity(beacon) : 0.85;
      var color = beacon.color || '#F5B942';
      var doomed = beacon.status === 'doomed';
      ctx.save();
      if (!doomed) {
        var glow = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 90 * intensity + 20);
        glow.addColorStop(0, 'rgba(255, 214, 120, ' + (0.55 * intensity).toFixed(3) + ')');
        glow.addColorStop(0.5, 'rgba(245, 185, 66, ' + (0.22 * intensity).toFixed(3) + ')');
        glow.addColorStop(1, 'rgba(245, 185, 66, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 90 * intensity + 20, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = doomed ? 'rgba(120, 110, 100, 0.8)' : color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 26);
      ctx.lineTo(p.x, p.y - 22);
      ctx.stroke();
      ctx.fillStyle = doomed ? '#5A5348' : color;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 26, doomed ? 5 : 8 + 2 * Math.sin(time * 2 + (beacon.pulsePhase || 0)), 0, Math.PI * 2);
      ctx.fill();
      if (!doomed) {
        ctx.fillStyle = '#FFF3C4';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 26, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      var fogTier = 1;
      if (state.systems) {
        for (var j = 0; j < state.systems.length; j++) {
          if (state.systems[j].id === beacon.systemId) fogTier = state.systems[j].currentFogTier || 1;
        }
      }
      var label = beacon.name.toUpperCase() + ' · FOG T' + fogTier + ' (x' + [1, 1.25, 1.5, 1.75, 2][fogTier - 1].toFixed(2) + ')';
      if (beacon.doomSol) label += ' · DOOM SOL ' + beacon.doomSol;
      if (beacon.isHome) label += ' · HOME';
      ctx.font = 'bold 15px system-ui, sans-serif';
      var tw = ctx.measureText(label).width;
      var lx = p.x - tw / 2;
      var ly = p.y + 40;
      if (beacon.id === 'brinegate' && limbGeo) {
        lx = limbGeo.labelX - tw / 2;
        ly = limbGeo.labelY;
      }
      // A label is only drawn when it can be read: in chart mode the
      // star chart already names every system, so scene beacon labels
      // would only peek out from behind the chart panels as ghosts. In
      // play mode a beacon far from the ship (Saltspire, 548U from
      // Brinegate) has nothing actionable to say, and a label whose pill
      // falls under the Discovery Log panel shows through as a half-cut
      // ghost line. Both cases hide the label; the beacon lamp itself
      // still draws.
      var ship = state.ship || {};
      var sdx = (beacon.x || 0) - (ship.x || 0);
      var sdy = (beacon.y || 0) - (ship.y || 0);
      var distToShip = Math.sqrt(sdx * sdx + sdy * sdy);
      var logRect = { x: 16, y: 140, w: 300, h: 172 };
      var pillHitsLog = state.mode === 'play' &&
        (lx - 10) < (logRect.x + logRect.w) && (lx + tw + 10) > logRect.x &&
        (ly - 19) < (logRect.y + logRect.h) && (ly + 7) > logRect.y;
      if (state.mode !== 'chart' && distToShip <= 500 && !pillHitsLog) {
        ctx.fillStyle = 'rgba(8, 20, 28, 0.82)';
        ctx.beginPath();
        ctx.roundRect(lx - 10, ly - 19, tw + 20, 26, 7);
        ctx.fill();
        ctx.fillStyle = doomed ? '#8A8078' : '#F5B942';
        ctx.fillText(label, lx, ly);
      }
      ctx.restore();
    }
  }

  BOB.register('BeaconRender', {
    render: render
  });
})(window.BOB);
