(() => {
  const GAME_CONFIG = {
    logicalWidth: 960,
    logicalHeight: 600,
    arenaInset: 16,
    maxDeltaSeconds: 0.05,
    roundDuration: 60,
    scoring: {
      absorb: 25,
      enemyHit: 100,
    },
    player: {
      radius: 20,
      maxHealth: 3,
      absorbRadius: 38,
      absorbDuration: 0.22,
      absorbCooldown: 0.35,
      speed: 360,
      hitFlashDuration: 0.2,
      hullColor: '#1e293b',
      outlineColor: '#38bdf8',
      coreColor: '#7dd3fc',
      auraColor: 'rgba(56, 189, 248, 0.35)',
      absorbRingColor: 'rgba(56, 189, 248, 0.85)',
      absorbedColor: '#fbbf24',
      hitFlashColor: 'rgba(251, 113, 133, 0.75)',
    },
    enemy: {
      radius: 22,
      maxHealth: 5,
      hitFlashDuration: 0.16,
      fireInterval: 1.4, // seconds between shots
      initialDelay: 0.6, // seconds before first shot
      hullColor: '#2a1829',
      outlineColor: '#f43f5e',
      coreColor: '#fb7185',
    },
    projectile: {
      radius: 6,
      speed: 260, // pixels per second
      color: '#fb7185',
      glowColor: 'rgba(244, 63, 94, 0.3)',
    },
    playerProjectile: {
      radius: 7,
      speed: 440, // pixels per second
      color: '#fbbf24',
      glowColor: 'rgba(251, 191, 36, 0.35)',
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
