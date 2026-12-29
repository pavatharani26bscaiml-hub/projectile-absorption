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

      this.hasAbsorbed = false;
      this.hitFlashTimer = 0;
      this.absorbTimer = 0;
      this.absorbCooldownTimer = 0;
      this._spaceWasDown = false;
    }

    get isAbsorbing() {
      return this.absorbTimer > 0;
    }

    onAbsorbSuccess() {
      this.hasAbsorbed = true;
      this.absorbTimer = 0;
    }

    onProjectileHit() {
      this.hitFlashTimer = window.GAME_CONFIG.player.hitFlashDuration;
    }

    update(dt, input, playerProjectiles) {
      const { player, playerProjectile } = window.GAME_CONFIG;

      if (this.hitFlashTimer > 0) {
        this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
      }
      if (this.absorbTimer > 0) {
        this.absorbTimer = Math.max(0, this.absorbTimer - dt);
      }
      if (this.absorbCooldownTimer > 0) {
        this.absorbCooldownTimer = Math.max(0, this.absorbCooldownTimer - dt);
      }

      const spaceDown = input.isKeyDown('Space');
      if (spaceDown && !this._spaceWasDown) {
        if (this.hasAbsorbed && playerProjectiles) {
          playerProjectiles.push(
            new window.Projectile(this.x, this.y - this.radius, 0, -playerProjectile.speed, 'player')
          );
          this.hasAbsorbed = false;
        } else if (this.absorbCooldownTimer <= 0) {
          this.absorbTimer = player.absorbDuration;
          this.absorbCooldownTimer = player.absorbCooldown;
        }
      }
      this._spaceWasDown = spaceDown;

      let moveX = 0;

      if (input.isKeyDown('ArrowLeft') || input.isKeyDown('KeyA')) moveX -= 1;
      if (input.isKeyDown('ArrowRight') || input.isKeyDown('KeyD')) moveX += 1;

      this.vx = moveX * this.speed;
      this.x = Math.max(this.minX, Math.min(this.maxX, this.x + this.vx * dt));
    }

    render(ctx) {
      const { player } = window.GAME_CONFIG;
      const { x, y, radius } = this;

      ctx.save();
      ctx.translate(x, y);

      // Subtle outer absorption aura (brighter when actively absorbing)
      ctx.beginPath();
      ctx.arc(0, 0, this.isAbsorbing ? player.absorbRadius : radius + 6, 0, Math.PI * 2);
      ctx.strokeStyle = this.isAbsorbing ? player.absorbRingColor : player.auraColor;
      ctx.lineWidth = this.isAbsorbing ? 3 : 2;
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
      ctx.fillStyle = this.hasAbsorbed ? player.absorbedColor : player.coreColor;
      ctx.fill();

      // Brief hit/absorption ring effect
      if (this.hitFlashTimer > 0) {
        const progress = 1 - this.hitFlashTimer / player.hitFlashDuration;
        const ringRadius = radius + 6 + progress * 18;
        ctx.beginPath();
        ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = player.hitFlashColor;
        ctx.globalAlpha = 1 - progress;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  window.Player = Player;
})();
