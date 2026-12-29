(() => {
  const GAME_CONFIG = {
    logicalWidth: 960,
    logicalHeight: 600,
    maxDeltaSeconds: 0.05,
    colors: {
      background: '#070a10',
      grid: 'rgba(56, 189, 248, 0.06)',
      core: '#38bdf8',
      coreGlow: 'rgba(56, 189, 248, 0.25)',
      textPrimary: '#e2e8f0',
      textMuted: '#94a3b8',
    },
  };

  window.GAME_CONFIG = Object.freeze(GAME_CONFIG);
})();
