(() => {
  /**
   * Visible projectile fired by enemies toward the player.
   */
  class Projectile {
    constructor(x, y, vx, vy) {
      const { projectile } = window.GAME_CONFIG;
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.radius = projectile.radius;
      this.active = true;
    }

    update(dt, playWidth, playHeight) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      const margin = this.radius + 8;
      if (
        this.x < -margin ||
        this.x > playWidth + margin ||
        this.y < -margin ||
        this.y > playHeight + margin
      ) {
        this.active = false;
      }
    }

    render(ctx) {
      const { projectile } = window.GAME_CONFIG;
      ctx.save();
      ctx.translate(this.x, this.y);

      // Outer glow
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = projectile.glowColor;
      ctx.fill();

      // Core
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = projectile.color;
      ctx.fill();

      ctx.restore();
    }
  }

  window.Projectile = Projectile;
})();
