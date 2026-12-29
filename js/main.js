(() => {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const fpsEl = document.getElementById('hud-fps');
  const statusEl = document.getElementById('hud-status');

  const { logicalWidth, logicalHeight, maxDeltaSeconds } = window.GAME_CONFIG;

  function configureCanvasResolution() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = logicalWidth * dpr;
    canvas.height = logicalHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  configureCanvasResolution();
  window.addEventListener('resize', configureCanvasResolution);

  const input = new window.InputHandler(canvas);
  const game = new window.Game(canvas, ctx, input);

  let lastTimestamp = performance.now();
  let fpsAccumulator = 0;
  let frameCount = 0;

  function loop(timestamp) {
    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    // Clamp dt so tab-switching doesn't cause huge simulation jumps
    const dt = Math.min(rawDt, maxDeltaSeconds);

    game.update(dt);
    game.render();

    // Update FPS readout every 0.5s
    fpsAccumulator += rawDt;
    frameCount += 1;
    if (fpsAccumulator >= 0.5) {
      const fps = Math.round(frameCount / fpsAccumulator);
      if (fpsEl) {
        fpsEl.textContent = `${fps} FPS`;
      }
      fpsAccumulator = 0;
      frameCount = 0;
    }

    if (statusEl) {
      statusEl.textContent = game.state.toUpperCase();
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
