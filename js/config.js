(() => {
  const GAME_CONFIG = {
    logicalWidth: 960,
    logicalHeight: 600,
    arenaInset: 16,
    maxDeltaSeconds: 0.05,
    roundDuration: 60,
    levels: {
      1: {
        name: 'LEVEL 1 — STARTER STAGE',
        enemyHealth: 5,
        fireInterval: 2.0,
        initialDelay: 1.2,
        projectileSpeed: 180,
      },
      2: {
        name: 'LEVEL 2 — ESCALATION',
        enemyHealth: 8,
        fireInterval: 1.35,
        initialDelay: 0.8,
        projectileSpeed: 240,
        patrolSpeed: 120,
        spreadCount: 2,
        spreadAngle: 0.22,
        hasSwitches: true,
        absorbCap: 12,
      },
    },
    scoring: {
      absorb: 25,
      enemyHit: 100,
    },
    player: {
      radius: 20,
      maxHealth: 3,
      absorbRadius: 42,
      absorbDuration: 0.32,
      absorbCooldown: 0.25,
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
      fireInterval: 2.0, // generous starter interval
      initialDelay: 1.2, // give player time to orient
      hullColor: '#2a1829',
      outlineColor: '#f43f5e',
      coreColor: '#fb7185',
    },
    projectile: {
      radius: 6,
      speed: 180, // slower starter projectiles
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
