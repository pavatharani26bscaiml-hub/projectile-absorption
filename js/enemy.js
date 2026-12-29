(() => {
  /**
   * Basic enemy positioned near the top of the play area that periodically
   * fires projectiles aimed toward the player.
   */
  class Enemy {
    constructor(playWidth) {
      const { arenaInset, enemy } = window.GAME_CONFIG;

      this.radius = enemy.radius;
      this.x = playWidth / 2;
      this.y = arenaInset + this.radius + 32;

      this.fireInterval = enemy.fireInterval;
      this.fireTimer = enemy.initialDelay;
    }

    update(dt, player, projectiles) {
      this.fireTimer -= dt;
      if (this.fireTimer <= 0) {
        this.fireTimer += this.fireInterval;
        this._fireAt(player, projectiles);
      }
    }

    _fireAt(player, projectiles) {
      const { projectile } = window.GAME_CONFIG;
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.hypot(dx, dy) || 1;

      const vx = (dx / dist) * projectile.speed;
      const vy = (dy / dist) * projectile.speed;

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
      ctx.fillStyle = enemy.coreColor;
      ctx.fill();

      ctx.restore();
    }
  }

  window.Enemy = Enemy;
})();
