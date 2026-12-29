(() => {
  /**
   * Core Game controller.
   * Manages game state, update loop, and canvas rendering.
   */
  class Game {
    constructor(canvas, ctx, input) {
      this.canvas = canvas;
      this.ctx = ctx;
      this.input = input;

      this.width = window.GAME_CONFIG.logicalWidth;
      this.height = window.GAME_CONFIG.logicalHeight;

      this.sfx = new window.SoundFX();
      this.reset();
      this.state = 'title';
      this.resultTitle = 'PROJECTILE ABSORPTION';
      this.resultMessage =
        'Move with A/D or ←/→. Press SPACE near incoming shots to ABSORB, then press SPACE again to FIRE back.';
    }

    startGame() {
      this.reset();
    }

    reset() {
      this.score = 0;
      this.startLevel(1);
    }

    startLevel(levelNumber) {
      const levelConfig = window.GAME_CONFIG.levels[levelNumber] || window.GAME_CONFIG.levels[1];

      this.level = levelNumber;
      this.levelConfig = levelConfig;
      this.state = 'playing'; // 'playing' | 'levelcomplete' | 'gameover'
      this.elapsedTime = 0;
      this.timeRemaining = levelConfig.roundDuration || window.GAME_CONFIG.roundDuration;
      this.resultTitle = '';
      this.resultMessage = '';

      this.player = new window.Player(this.width, this.height);
      this.enemy = new window.Enemy(this.width, levelConfig);
      this.projectiles = [];
      this.playerProjectiles = [];
      const switchPositions = levelConfig.switchPositions || [];
      this.switches = switchPositions.map((pos) => new window.EnvSwitch(pos.x, pos.y));
      this.barrierY = this.height * 0.28;
      this.barrierOpen = !levelConfig.hasSwitches;
      this.absorbCap = levelConfig.absorbCap || null;
      this.absorbsRemaining = this.absorbCap !== null ? this.absorbCap : Infinity;
    }

    nextLevel() {
      if (window.GAME_CONFIG.levels[this.level + 1]) {
        this.startLevel(this.level + 1);
      } else {
        this.reset();
      }
    }

    togglePause() {
      if (this.state === 'playing') {
        this.state = 'paused';
        this.resultTitle = 'PAUSED';
        this.resultMessage = 'Press P or Esc to resume.';
      } else if (this.state === 'paused') {
        this.state = 'playing';
      }
    }

    /**
     * Advance simulation by dt seconds.
     */
    update(dt) {
      if (this.state !== 'playing') return;

      const { scoring } = window.GAME_CONFIG;

      this.elapsedTime += dt;
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      this.player.update(dt, this.input, this.playerProjectiles, this.sfx);
      this.enemy.update(dt, this.player, this.projectiles);
      for (const sw of this.switches) {
        sw.update(dt);
      }

      for (const sw of this.switches) {
        sw.render(ctx);
      }
      for (const proj of this.projectiles) {
        proj.update(dt, this.width, this.height);
        if (!proj.active) continue;

        if (
          this.player.isAbsorbing &&
          !this.player.hasAbsorbed &&
          this.absorbsRemaining > 0 &&
          this._isWithinRadius(proj, this.player, window.GAME_CONFIG.player.absorbRadius)
        ) {
          proj.active = false;
          this.absorbsRemaining -= 1;
          this.score += scoring.absorb;
          this.player.onAbsorbSuccess();
          this.sfx.playAbsorb();
        } else if (this._isColliding(proj, this.player)) {
          proj.active = false;
          this.player.onProjectileHit();
          this.sfx.playHit();
        }
      }
      this.projectiles = this.projectiles.filter((proj) => proj.active);

      for (const proj of this.playerProjectiles) {
        proj.update(dt, this.width, this.height);
        if (!proj.active) continue;

        for (const sw of this.switches) {
          if (!sw.activated && this._isColliding(proj, sw)) {
            proj.active = false;
            sw.activate();
            this.score += 50;
            this.sfx.playAbsorb();
            if (this.switches.every((s) => s.activated)) {
              this.barrierOpen = true;
              this.enemy.stun(1.5);
              this.sfx.playEnemyHit();
            }
            break;
          }
        }

        if (proj.active && !this.barrierOpen && proj.y <= this.barrierY) {
          proj.active = false;
          this.sfx.playHit();
        }

        if (proj.active && this.enemy.health > 0 && this._isColliding(proj, this.enemy)) {
          proj.active = false;
          this.score += scoring.enemyHit;
          this.enemy.takeDamage(1);
          this.sfx.playEnemyHit();
        }
      }
      this.playerProjectiles = this.playerProjectiles.filter((proj) => proj.active);

      if (this.enemy.health <= 0) {
        if (window.GAME_CONFIG.levels[this.level + 1]) {
          this.state = 'levelcomplete';
          this.resultTitle = `LEVEL ${this.level} COMPLETE`;
          this.resultMessage = `Enemy defeated! Ready for Level ${this.level + 1}?`;
        } else {
          this._endGame('VICTORY', 'All levels cleared!');
        }
      } else if (this.player.health <= 0) {
        this._endGame('DEFEAT', 'You ran out of health.');
      } else if (this.timeRemaining <= 0) {
        this._endGame('TIME UP', 'Time ran out.');
      } else if (
        this.absorbsRemaining <= 0 &&
        !this.player.hasAbsorbed &&
        this.playerProjectiles.length === 0
      ) {
        this._endGame('OUT OF CAPACITY', 'No absorbs remaining to defeat the enemy.');
      }
    }

    _endGame(title, message) {
      this.state = 'gameover';
      this.resultTitle = title;
      this.resultMessage = message;
    }

    _isWithinRadius(proj, target, targetRadius) {
      const dx = proj.x - target.x;
      const dy = proj.y - target.y;
      const combinedRadius = proj.radius + targetRadius;
      return dx * dx + dy * dy <= combinedRadius * combinedRadius;
    }

    _isColliding(a, b) {
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const combinedRadius = a.radius + b.radius;
      return dx * dx + dy * dy <= combinedRadius * combinedRadius;
    }

    /**
     * Render the current frame to the 2D context.
     */
    render() {
      const { ctx, width, height } = this;
      const { colors } = window.GAME_CONFIG;
      const theme = (this.levelConfig && this.levelConfig.theme) || colors;

      this._renderBackground(ctx, width, height, theme);
      this._renderGrid(ctx, width, height, theme.grid);
      this._renderPlayAreaBorder(ctx, width, height, theme.arenaBorder);
      this._renderBarrier(ctx, width);

      for (const sw of this.switches) {
        sw.render(ctx);
      }
      for (const proj of this.projectiles) {
        proj.render(ctx);
      }
      for (const proj of this.playerProjectiles) {
        proj.render(ctx);
      }
      this.enemy.render(ctx);
      this.player.render(ctx);
      this._renderStarterGuide(ctx, width);
    }

    _renderStarterGuide(ctx, width) {
      if (this.elapsedTime > 14 || this.enemy.health < this.enemy.maxHealth) return;

      const alpha = this.elapsedTime > 11 ? Math.max(0, (14 - this.elapsedTime) / 3) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';

      if (this.level === 1) {
        ctx.fillStyle = '#38bdf8';
        ctx.font = '600 13px system-ui, -apple-system, sans-serif';
        ctx.fillText('LEVEL 1 — STARTER STAGE', width / 2, 118);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '13px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          'Press SPACE near an incoming shot to ABSORB it, then press SPACE again to FIRE back.',
          width / 2,
          138
        );
      } else if (this.level === 2) {
        ctx.fillStyle = '#fb7185';
        ctx.font = '600 13px system-ui, -apple-system, sans-serif';
        ctx.fillText('LEVEL 2 — ESCALATION', width / 2, 118);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '13px system-ui, -apple-system, sans-serif';
        ctx.fillText(
          'Hit both switches to unlock the barrier. Watch your absorption capacity!',
          width / 2,
          138
        );
      }

      ctx.restore();
    }

    _renderBarrier(ctx, width) {
      if (this.switches.length === 0) return;

      const inset = window.GAME_CONFIG.arenaInset + 8;
      ctx.save();
      ctx.lineWidth = 3;

      if (this.barrierOpen) {
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
        ctx.setLineDash([8, 10]);
        ctx.beginPath();
        ctx.moveTo(inset, this.barrierY);
        ctx.lineTo(width - inset, this.barrierY);
        ctx.stroke();

        ctx.fillStyle = '#34d399';
        ctx.font = '600 11px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ROUTE OPEN', width / 2, this.barrierY - 8);
      } else {
        ctx.strokeStyle = '#f43f5e';
        ctx.beginPath();
        ctx.moveTo(inset, this.barrierY);
        ctx.lineTo(width - inset, this.barrierY);
        ctx.stroke();

        ctx.fillStyle = '#fb7185';
        ctx.font = '600 11px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BARRIER LOCKED — HIT BOTH SWITCHES TO OPEN', width / 2, this.barrierY - 8);
      }

      ctx.restore();
    }

    _renderBackground(ctx, width, height, colors) {
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.max(width, height) * 0.65;
      const gradient = ctx.createRadialGradient(cx, cy, 40, cx, cy, radius);
      gradient.addColorStop(0, colors.backgroundCenter);
      gradient.addColorStop(1, colors.backgroundEdge);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    _renderPlayAreaBorder(ctx, width, height, borderColor) {
      const inset = 16;
      ctx.save();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
      ctx.restore();
    }

    _renderGrid(ctx, width, height, gridColor) {
      const step = 40;
      ctx.save();
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();

      for (let x = step; x < width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }

      for (let y = step; y < height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }

      ctx.stroke();
      ctx.restore();
    }

    _renderCenterCore(ctx, cx, cy, colors) {
      const pulse = 1 + Math.sin(this.elapsedTime * 3) * 0.08;
      const radius = 22 * pulse;

      ctx.save();

      // Subtle outer glow
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = colors.coreGlow;
      ctx.fill();

      // Inner core placeholder
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = colors.core;
      ctx.fill();

      // Label
      ctx.fillStyle = colors.textMuted;
      ctx.font = '14px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Game loop active — ready for Phase 2', cx, cy + 68);

      ctx.restore();
    }
  }

  window.Game = Game;
})();
