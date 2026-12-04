// nebulaBackdrop.js — deep space, not a lagoon. THE fix.
// The old backdrop was a pale cyan wash that read like a lagoon: midtones
// too bright, contrast too low, no depth. This one is built the way the
// winner SKERROW is built — dark ground, warm pools of light, a gold
// headline on top. Base: near-black Prussian blue (#06121C). Over it,
// three slow nebula layers in deep sapphire (#123A5C), deep teal
// (#0E3A3A) and a touch of violet (#2A2A52), all at low alpha, all darker
// than the old wash by a factor of three. The warm half of the picture
// comes from the lantern star (upper right) and the ship's lantern — not
// from brightening the nebula. A dark vignette closes the edges so the
// centre reads. The scene is dark on purpose. Dark is what wins.
(function registerNebulaBackdrop(BOB) {
  function render(ctx, state) {
    var w = 1280;
    var h = 720;
    var time = (state && state.time) || 0;
    ctx.save();
    ctx.fillStyle = '#06121C';
    ctx.fillRect(0, 0, w, h);

    var layer1 = ctx.createRadialGradient(w * 0.24, h * 0.30, 40, w * 0.24, h * 0.30, 520);
    layer1.addColorStop(0, 'rgba(18, 58, 92, 0.55)');
    layer1.addColorStop(0.55, 'rgba(14, 42, 68, 0.28)');
    layer1.addColorStop(1, 'rgba(14, 42, 68, 0)');
    ctx.fillStyle = layer1;
    ctx.fillRect(0, 0, w, h);

    var breathe = 0.5 + 0.08 * Math.sin(time * 0.11);
    var layer2 = ctx.createRadialGradient(w * 0.62, h * 0.68, 30, w * 0.62, h * 0.68, 460);
    layer2.addColorStop(0, 'rgba(14, 58, 58, ' + (0.5 * breathe + 0.25).toFixed(3) + ')');
    layer2.addColorStop(0.6, 'rgba(12, 44, 48, 0.22)');
    layer2.addColorStop(1, 'rgba(12, 44, 48, 0)');
    ctx.fillStyle = layer2;
    ctx.fillRect(0, 0, w, h);

    var layer3 = ctx.createRadialGradient(w * 0.85, h * 0.12, 20, w * 0.85, h * 0.12, 380);
    layer3.addColorStop(0, 'rgba(42, 42, 82, 0.42)');
    layer3.addColorStop(0.6, 'rgba(28, 32, 64, 0.18)');
    layer3.addColorStop(1, 'rgba(28, 32, 64, 0)');
    ctx.fillStyle = layer3;
    ctx.fillRect(0, 0, w, h);

    var drift = ctx.createRadialGradient(w * 0.42, h * 0.52, 60, w * 0.42, h * 0.52, 640);
    drift.addColorStop(0, 'rgba(10, 32, 44, 0.30)');
    drift.addColorStop(1, 'rgba(10, 32, 44, 0)');
    ctx.fillStyle = drift;
    ctx.fillRect(0, 0, w, h);

    var vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
    vig.addColorStop(0, 'rgba(2, 6, 10, 0)');
    vig.addColorStop(1, 'rgba(2, 6, 10, 0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  BOB.register('NebulaBackdrop', {
    render: render
  });
})(window.BOB);
