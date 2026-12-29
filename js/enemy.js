(() => {
  /**
   * Basic enemy positioned near the top of the play area that periodically
   * fires projectiles aimed toward the player.
   */
  class Enemy {
    constructor(playWidth, levelConfig) {
      const { arenaInset, enemy, projectile } = window.GAME_CONFIG;

      this.radius = enemy.radius;
      this.x = playWidth / 2;
      this.y = arenaInset + this.radius + 32;

      this.maxHealth = (levelConfig && levelConfig.enemyHealth) || enemy.maxHealth;
      this.health = this.maxHealth;
      this.hitFlashTimer = 0;

      this.fireInterval = (levelConfig && levelConfig.fireInterval) || enemy.fireInterval;
      this.fireTimer = (levelConfig && levelConfig.initialDelay) || enemy.initialDelay;
      this.projectileSpeed = (levelConfig && levelConfig.projectileSpeed) || projectile.speed;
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

      this.fireTimer -= dt;
      if (this.fireTimer <= 0) {
        this.fireTimer += this.fireInterval;
        this._fireAt(player, projectiles);
      }
    }

    _fireAt(player, projectiles) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.hypot(dx, dy) || 1;

      const vx = (dx / dist) * this.projectileSpeed;
      const vy = (dy / dist) * this.projectileSpeed;

      projectiles.push(new window.Projectile(this.x, this.y + this.radius * 0.5, vx, vy));
    }

    render(ctx) {
      const { enemy } = window.GAME_CONFIG;
      const { x, y, radius } = this;

      ctx.save();
      ctx.translate(x, y);

      // Outer diamond hull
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
