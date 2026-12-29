(() => {
  const GAME_CONFIG = {
    logicalWidth: 960,
    logicalHeight: 600,
    arenaInset: 16,
    maxDeltaSeconds: 0.05,
    player: {
      radius: 20,
      speed: 360,
      hullColor: '#1e293b',
      outlineColor: '#38bdf8',
      coreColor: '#7dd3fc',
      auraColor: 'rgba(56, 189, 248, 0.35)',
    },
    colors: {
      background: '#070a10',
      backgroundEdge: '#04060a',
      backgroundCenter: '#0d1524',
      arenaBorder: 'rgba(56, 189, 248, 0.28)',
      grid: 'rgba(56, 189, 248, 0.06)',
      core: '#38bdf8',
      coreGlow: 'rgba(56, 189, 248, 0.25)',
      textPrimary: '#e2e8f0',
      textMuted: '#94a3b8',
    },
  };

  window.GAME_CONFIG = Object.freeze(GAME_CONFIG);
})();
