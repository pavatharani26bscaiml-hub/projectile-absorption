(() => {
  /**
   * Basic enemy positioned near the top of the play area that periodically
   * fires projectiles aimed toward the player.
   */
  class Enemy {
    constructor(playWidth, levelConfig) {
      const { arenaInset, enemy, projectile } = window.GAME_CONFIG;

      this.radius = enemy.radius;
      this.playWidth = playWidth;
      this.x = playWidth / 2;
      this.y = arenaInset + this.radius + 32;

      this.maxHealth = (levelConfig && levelConfig.enemyHealth) || enemy.maxHealth;
      this.health = this.maxHealth;
      this.hitFlashTimer = 0;
      this.stunTimer = 0;

      this.fireInterval = (levelConfig && levelConfig.fireInterval) || enemy.fireInterval;
      this.fireTimer = (levelConfig && levelConfig.initialDelay) || enemy.initialDelay;
      this.projectileSpeed = (levelConfig && levelConfig.projectileSpeed) || projectile.speed;
      this.patrolSpeed = (levelConfig && levelConfig.patrolSpeed) || 0;
      this.patrolDir = 1;
      this.spreadCount = (levelConfig && levelConfig.spreadCount) || 1;
      this.spreadAngle = (levelConfig && levelConfig.spreadAngle) || 0;
      this.patterns = (levelConfig && levelConfig.patterns) || ['aimed'];
      this.doubleTapDelay = (levelConfig && levelConfig.doubleTapDelay) || 0.35;
      this.patternIndex = 0;
      this.pendingFollowUp = false;
      this.variant = (levelConfig && levelConfig.enemyVariant) || 'standard';
    }

    stun(duration = 2.5) {
      this.stunTimer = Math.max(this.stunTimer, duration);
    }

    takeDamage(amount = 1) {
      this.health = Math.max(0, this.health - amount);
      this.hitFlashTimer = window.GAME_CONFIG.enemy.hitFlashDuration;
    }

    update(dt, player, projectiles) {
      if (this.hitFlashTimer > 0) {
        this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
      }
      if (this.health <= 0) return;

      if (this.stunTimer > 0) {
        this.stunTimer = Math.max(0, this.stunTimer - dt);
        return;
      }

      if (this.patrolSpeed > 0) {
        const margin = window.GAME_CONFIG.arenaInset + this.radius + 48;
        this.x += this.patrolSpeed * this.patrolDir * dt;
        if (this.x <= margin) {
          this.x = margin;
          this.patrolDir = 1;
        } else if (this.x >= this.playWidth - margin) {
          this.x = this.playWidth - margin;
          this.patrolDir = -1;
        }
      }

      this.fireTimer -= dt;
      if (this.fireTimer <= 0) {
        const pattern = this.patterns[this.patternIndex % this.patterns.length];
        if (pattern === 'doubleTap' && !this.pendingFollowUp) {
          this.pendingFollowUp = true;
          this.fireTimer += this.doubleTapDelay;
          this._fireAt(player, projectiles, 'aimed');
        } else {
          this.pendingFollowUp = false;
          this.fireTimer += this.fireInterval;
          this._fireAt(player, projectiles, pattern);
          this.patternIndex = (this.patternIndex + 1) % this.patterns.length;
        }
      }
    }

    _fireAt(player, projectiles, pattern = 'aimed') {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const baseAngle = Math.atan2(dy, dx);

      if (pattern === 'fan') {
        const fanAngles = [-0.28, 0, 0.28];
        const fanSpeed = this.projectileSpeed * 1.08;
        for (const offset of fanAngles) {
          const angle = Math.PI / 2 + offset;
          projectiles.push(
            new window.Projectile(
              this.x,
              this.y + this.radius * 0.5,
              Math.cos(angle) * fanSpeed,
              Math.sin(angle) * fanSpeed
            )
          );
        }
        return;
      }

      const count = pattern === 'spread' ? this.spreadCount : 1;
      for (let i = 0; i < count; i += 1) {
        const offset = count === 1 ? 0 : (i - (count - 1) / 2) * this.spreadAngle;
        const angle = baseAngle + offset;
        const vx = Math.cos(angle) * this.projectileSpeed;
        const vy = Math.sin(angle) * this.projectileSpeed;
        projectiles.push(new window.Projectile(this.x, this.y + this.radius * 0.5, vx, vy));
      }
    }

    render(ctx) {
      const { enemy } = window.GAME_CONFIG;
      const { x, y, radius } = this;

      ctx.save();
      ctx.translate(x, y);

      // Clearly visible red target glow ring
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.35, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (this.variant === 'warden') {
        // Level 2 armored twin-wing hull
        ctx.beginPath();
        ctx.moveTo(0, -radius * 1.05);
        ctx.lineTo(radius * 1.35, -radius * 0.25);
        ctx.lineTo(radius * 0.95, radius * 0.85);
        ctx.lineTo(0, radius * 0.55);
        ctx.lineTo(-radius * 0.95, radius * 0.85);
        ctx.lineTo(-radius * 1.35, -radius * 0.25);
        ctx.closePath();
        ctx.fillStyle = '#31102f';
        ctx.fill();
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else {
        // Level 1 outer diamond hull
        ctx.beginPath();
        ctx.moveTo(0, -radius);
        ctx.lineTo(radius, 0);
        ctx.lineTo(0, radius);
        ctx.lineTo(-radius, 0);
        ctx.closePath();
        ctx.fillStyle = enemy.hullColor;
        ctx.fill();
        ctx.strokeStyle = enemy.outlineColor;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Inner emitter core
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = this.hitFlashTimer > 0 ? '#ffffff' : enemy.coreColor;
      ctx.fill();

      // Health bar above enemy
      const barWidth = 64;
      const barHeight = 6;
      const barX = -barWidth / 2;
      const barY = -radius - 16;
      const healthRatio = this.maxHealth > 0 ? this.health / this.maxHealth : 0;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(barX, barY, barWidth, barHeight);

      ctx.fillStyle = enemy.outlineColor;
      ctx.fillRect(barX, barY, barWidth * healthRatio, barHeight);

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barWidth, barHeight);

      ctx.restore();
    }
  }

  window.Enemy = Enemy;
})();
