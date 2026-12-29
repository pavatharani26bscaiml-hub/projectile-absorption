(() => {
  /**
   * Player-controlled absorber vessel positioned near the bottom of the play area.
   */
  class Player {
    constructor(playWidth, playHeight) {
      const { arenaInset, player } = window.GAME_CONFIG;

      this.radius = player.radius;
      this.speed = player.speed;
      this.minX = arenaInset + this.radius + 4;
      this.maxX = playWidth - arenaInset - this.radius - 4;
      this.minY = arenaInset + this.radius + 4;
      this.maxY = playHeight - arenaInset - this.radius - 4;

      this.x = playWidth / 2;
      this.y = playHeight - arenaInset - this.radius - 28;
      this.vx = 0;
      this.vy = 0;
    }

    update(dt, input) {
      let moveX = 0;
      let moveY = 0;

      if (input.isKeyDown('ArrowLeft') || input.isKeyDown('KeyA')) moveX -= 1;
      if (input.isKeyDown('ArrowRight') || input.isKeyDown('KeyD')) moveX += 1;
      if (input.isKeyDown('ArrowUp') || input.isKeyDown('KeyW')) moveY -= 1;
      if (input.isKeyDown('ArrowDown') || input.isKeyDown('KeyS')) moveY += 1;

      if (moveX !== 0 && moveY !== 0) {
        const inv = 1 / Math.SQRT2;
        moveX *= inv;
        moveY *= inv;
      }

      this.vx = moveX * this.speed;
      this.vy = moveY * this.speed;

      this.x = Math.max(this.minX, Math.min(this.maxX, this.x + this.vx * dt));
      this.y = Math.max(this.minY, Math.min(this.maxY, this.y + this.vy * dt));
    }

    render(ctx) {
      const { player } = window.GAME_CONFIG;
      const { x, y, radius } = this;

      ctx.save();
      ctx.translate(x, y);

      // Subtle outer absorption aura
      ctx.beginPath();
      ctx.arc(0, 0, radius + 6, 0, Math.PI * 2);
      ctx.strokeStyle = player.auraColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Main chevron/hull shape
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.lineTo(radius * 0.9, radius * 0.75);
      ctx.lineTo(0, radius * 0.35);
      ctx.lineTo(-radius * 0.9, radius * 0.75);
      ctx.closePath();
      ctx.fillStyle = player.hullColor;
      ctx.fill();
      ctx.strokeStyle = player.outlineColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner energy core
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = player.coreColor;
      ctx.fill();

      ctx.restore();
    }
  }

  window.Player = Player;
})();
