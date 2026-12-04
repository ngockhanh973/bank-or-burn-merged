// starfieldRender.js — star pinpoints, not star soup.
// The old sky was a milky wash with the stars drowned in it. Here the
// stars are the contrast: ~240 pinpoints on the dark blue, most of them
// small and steady, a dozen of them bright enough to carry a cross
// sparkle, a handful warm gold near the lantern star. Positions are
// seeded by the run seed, so the sky is the same sky every frame of the
// run — and a slow twinkle (never a blink) keeps it alive. A bright star
// field on a dark ground is what makes the eye believe it is in space.
(function registerStarfieldRender(BOB) {
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function ensureStars(state) {
    var seed = (state && state.seed) || 20261205;
    if (state._stars && state._starsSeed === seed) return state._stars;
    var next = mulberry32(seed ^ 0x5f3759df);
    var stars = [];
    for (var i = 0; i < 240; i++) {
      var roll = next();
      var bright = roll > 0.94;
      var gold = next() > 0.82;
      stars.push({
        x: next() * 1280,
        y: next() * 720,
        r: bright ? 1.8 + next() * 1.1 : 0.6 + next() * 0.9,
        bright: bright,
        gold: gold,
        phase: next() * Math.PI * 2,
        speed: 0.4 + next() * 1.2
      });
    }
    state._stars = stars;
    state._starsSeed = seed;
    return stars;
  }

  function render(ctx, state) {
    var stars = ensureStars(state);
    var time = (state && state.time) || 0;
    var cam = (state && state.camera) || {};
    var px = (cam.x || 0) * 0.04;
    var py = (cam.y || 0) * 0.04;
    ctx.save();
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = 0.72 + 0.28 * Math.sin(time * s.speed + s.phase);
      var x = ((s.x - px) % 1280 + 1280) % 1280;
      var y = ((s.y - py) % 720 + 720) % 720;
      ctx.globalAlpha = tw;
      ctx.fillStyle = s.gold ? '#FFE49E' : '#EAF4FF';
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.bright) {
        ctx.globalAlpha = tw * 0.7;
        ctx.strokeStyle = s.gold ? '#FFD678' : '#CFE8FF';
        ctx.lineWidth = 1;
        var arm = s.r * 3.2;
        ctx.beginPath();
        ctx.moveTo(x - arm, y);
        ctx.lineTo(x + arm, y);
        ctx.moveTo(x, y - arm);
        ctx.lineTo(x, y + arm);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  BOB.register('StarfieldRender', {
    render: render,
    ensureStars: ensureStars
  });
})(window.BOB);
