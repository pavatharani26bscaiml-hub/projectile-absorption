(() => {
  const canvas = document.getElementById('game-canvas');
  const wrapper = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('hud-score');
  const healthEl = document.getElementById('hud-health');
  const absorbedEl = document.getElementById('hud-absorbed');
  const capacityEl = document.getElementById('hud-capacity');
  const timeEl = document.getElementById('hud-time');
  const pauseBtn = document.getElementById('pause-btn');
  const overlayEl = document.getElementById('gameover-overlay');
  const overlayTitleEl = document.getElementById('gameover-title');
  const overlayMessageEl = document.getElementById('gameover-message');
  const overlayScoreEl = document.getElementById('gameover-score');
  const startBtn = document.getElementById('start-btn');
  const nextLevelBtn = document.getElementById('next-level-btn');
  const restartBtn = document.getElementById('restart-btn');

  const { logicalWidth, logicalHeight, maxDeltaSeconds } = window.GAME_CONFIG;
  const aspectRatio = logicalWidth / logicalHeight;

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = logicalWidth * dpr;
    canvas.height = logicalHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!wrapper) return;
    const availWidth = wrapper.clientWidth;
    const availHeight = wrapper.clientHeight;
    if (availWidth <= 0 || availHeight <= 0) return;

    let displayWidth = availWidth;
    let displayHeight = displayWidth / aspectRatio;

    if (displayHeight > availHeight) {
      displayHeight = availHeight;
      displayWidth = displayHeight * aspectRatio;
    }

    canvas.style.width = `${Math.floor(displayWidth)}px`;
    canvas.style.height = `${Math.floor(displayHeight)}px`;
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined' && wrapper) {
    new ResizeObserver(resizeCanvas).observe(wrapper);
  }

  const input = new window.InputHandler(canvas);
  const game = new window.Game(canvas, ctx, input);

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      game.togglePause();
    });
  }

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      game.startGame();
      if (overlayEl) overlayEl.classList.add('hidden');
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyP' || event.code === 'Escape') {
      game.togglePause();
    } else if (event.code === 'Enter') {
      if (game.state === 'title') {
        game.startGame();
      } else if (game.state === 'levelcomplete') {
        game.nextLevel();
      } else if (game.state === 'gameover') {
        game.reset();
      }
    }
  });

  if (nextLevelBtn) {
    nextLevelBtn.addEventListener('click', () => {
      game.nextLevel();
      if (overlayEl) overlayEl.classList.add('hidden');
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      game.reset();
      if (overlayEl) overlayEl.classList.add('hidden');
    });
  }

  let lastTimestamp = performance.now();

  function loop(timestamp) {
    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    // Clamp dt so tab-switching doesn't cause huge simulation jumps
    const dt = Math.min(rawDt, maxDeltaSeconds);

    game.update(dt);
    game.render();

    if (scoreEl) {
      scoreEl.textContent = String(game.score);
    }
    if (healthEl) {
      healthEl.textContent = `${game.player.health} / ${game.player.maxHealth}`;
    }
    if (absorbedEl) {
      absorbedEl.textContent = game.player.hasAbsorbed ? 'CHARGED' : 'EMPTY';
      absorbedEl.classList.toggle('hud__badge--charged', game.player.hasAbsorbed);
    }
    if (capacityEl) {
      capacityEl.textContent =
        game.absorbCap !== null ? `${game.absorbsRemaining} / ${game.absorbCap}` : '∞';
    }
    if (timeEl) {
      timeEl.textContent = `${Math.ceil(game.timeRemaining)}s`;
    }

    if (overlayEl) {
      const showOverlay = game.state === 'gameover' || game.state === 'levelcomplete';
      overlayEl.classList.toggle('hidden', !showOverlay);
      if (showOverlay) {
        const isLevelComplete = game.state === 'levelcomplete';
        if (overlayTitleEl) overlayTitleEl.textContent = game.resultTitle;
        if (overlayMessageEl) overlayMessageEl.textContent = game.resultMessage;
        if (overlayScoreEl) {
          overlayScoreEl.textContent = isLevelComplete
            ? `Score: ${game.score}`
            : `Final Score: ${game.score}`;
        }
        if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      game.togglePause();
    });
  }

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      game.startGame();
      if (overlayEl) overlayEl.classList.add('hidden');
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyP' || event.code === 'Escape') {
      game.togglePause();
    } else if (event.code === 'Enter') {
      if (game.state === 'title') {
        game.startGame();
      } else if (game.state === 'levelcomplete') {
        game.nextLevel();
      } else if (game.state === 'gameover') {
        game.reset();
      }
    }
  });

  if (nextLevelBtn) {
          nextLevelBtn.classList.toggle('hidden', !isLevelComplete);
          nextLevelBtn.textContent = `Continue to Level ${game.level + 1}`;
        }
        if (restartBtn) {
          restartBtn.classList.toggle('hidden', isLevelComplete);
        }
      }
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
