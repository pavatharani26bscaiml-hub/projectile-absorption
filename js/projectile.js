(() => {
  /**
   * Visible projectile fired by enemies toward the player.
   */
  class Projectile {
    constructor(x, y, vx, vy, owner = 'enemy') {
      const style =
        owner === 'player' ? window.GAME_CONFIG.playerProjectile : window.GAME_CONFIG.projectile;
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.owner = owner;
      this.radius = style.radius;
      this.color = style.color;
      this.glowColor = style.glowColor;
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
      ctx.save();
      ctx.translate(this.x, this.y);

      // Outer glow
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = this.glowColor;
      ctx.fill();

      // Core
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();

      ctx.restore();
    }
  }

  window.Projectile = Projectile;
})();
