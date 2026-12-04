// worldArchetypes.js — what each kind of world looks like, and why.
// Ten archetypes, ten silhouettes: an ocean world is bands of deep teal
// with a cream shore-line; a ringed giant wears its rings like a gambler;
// a dead star is a dark disc with a lit rim and a hollow heart. The
// renderer asks for a style and a draw-plan per archetype, and the plan
// is deterministic per system — the same world looks the same every run,
// so the star chart becomes a place you learn, not a screensaver.
(function registerWorldArchetypes(BOB) {
  var ARCHETYPES = {
    ocean: { bands: ['#0E3A3A', '#175456', '#287778', '#4EA8A2'], ring: false, craters: 0, glow: '#4EA8A2', limb: '#F2E8D5', note: 'banded teal water' },
    tide: { bands: ['#123F3A', '#1E5A4E', '#3E7A5A', '#7FE08A'], ring: false, craters: 2, glow: '#7FE08A', limb: '#F2E8D5', note: 'tide scars, green light' },
    ringed: { bands: ['#4A3A20', '#6B5636', '#8A6F45', '#C9A86A'], ring: true, craters: 0, glow: '#F5B942', limb: '#FFE49E', note: 'gold bands, wide rings' },
    ice: { bands: ['#5A7FA8', '#7FA8C8', '#9FD8E8', '#D8F0F8'], ring: false, craters: 3, glow: '#9FD8E8', limb: '#FFFFFF', note: 'pale ice, crystal cracks' },
    spire: { bands: ['#3A2F52', '#5A4480', '#8A7FB8', '#B8A8D8'], ring: false, craters: 1, glow: '#FFE49E', limb: '#F2E8D5', note: 'violet spire, gold tip' },
    deadmoon: { bands: ['#2E2620', '#4A4038', '#6B5B4A', '#8A7A66'], ring: false, craters: 8, glow: '#FF7B54', limb: '#C9A86A', note: 'cratered, rust-lit' },
    deadstar: { bands: ['#1A1E2E', '#2E3444', '#3A3F52', '#4A5068'], ring: false, craters: 0, glow: '#F5B942', limb: '#FFE49E', note: 'dark disc, lit rim, hollow heart' },
    lava: { bands: ['#3A1408', '#7A2810', '#C14B2A', '#E4572E'], ring: false, craters: 4, glow: '#FFB347', limb: '#FF7B54', note: 'cracks of light in dark crust' },
    crystal: { bands: ['#2A4A58', '#4A7A8A', '#8FB8C8', '#C8E8F0'], ring: false, craters: 2, glow: '#B8D8E8', limb: '#FFFFFF', note: 'glass cliffs, ringing light' },
    storm: { bands: ['#2E3444', '#4A5068', '#6E7F8A', '#8A9AA8'], ring: false, craters: 0, glow: '#B8D8E8', limb: '#F2E8D5', note: 'a storm that never leaves' }
  };

  function archetypeFor(id) {
    return ARCHETYPES[id] || ARCHETYPES.ocean;
  }

  function drawWorldDisc(ctx, system, x, y, r, time) {
    var style = archetypeFor(system.archetype);
    var bands = style.bands;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    for (var i = 0; i < bands.length; i++) {
      ctx.fillStyle = bands[i];
      var bandH = (r * 2) / bands.length;
      var wobble = Math.sin(time * 0.2 + i * 1.7 + (system.seedOffset || 0)) * r * 0.06;
      ctx.fillRect(x - r, y - r + i * bandH + wobble, r * 2, bandH + 2);
    }
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = style.glow;
    ctx.beginPath();
    ctx.ellipse(x - r * 0.3, y - r * 0.45, r * 0.55, r * 0.22, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Terminator: the night side. A planet with no dark side is a
    // poster; the shadow is what makes the lit rim read as light.
    var night = ctx.createRadialGradient(x + r * 0.55, y + r * 0.55, r * 0.1, x + r * 0.55, y + r * 0.55, r * 1.15);
    night.addColorStop(0, 'rgba(4, 8, 12, 0.55)');
    night.addColorStop(0.6, 'rgba(4, 8, 12, 0.28)');
    night.addColorStop(1, 'rgba(4, 8, 12, 0)');
    ctx.fillStyle = night;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (style.craters > 0) {
      ctx.fillStyle = 'rgba(8, 20, 28, 0.35)';
      for (var c = 0; c < style.craters; c++) {
        var ca = (c * 2.4 + (system.seedOffset || 0) * 0.13) % (Math.PI * 2);
        var cd = r * (0.3 + ((c * 37) % 50) / 100);
        ctx.beginPath();
        ctx.arc(x + Math.cos(ca) * cd, y + Math.sin(ca) * cd, r * (0.08 + (c % 3) * 0.03), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = style.limb;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.7);
    ctx.stroke();
    ctx.restore();
    if (style.ring) {
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 201, 126, 0.55)';
      ctx.lineWidth = r * 0.045;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.7, r * 0.34, -0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(245, 185, 66, 0.32)';
      ctx.lineWidth = r * 0.022;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.95, r * 0.4, -0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  BOB.register('WorldArchetypes', {
    archetypeFor: archetypeFor,
    drawWorldDisc: drawWorldDisc,
    ARCHETYPES: ARCHETYPES
  });
})(window.BOB);
