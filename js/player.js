(() => {
  /**
   * Player-controlled absorber vessel positioned near the bottom of the play area.
   */
  class Player {
    constructor(playWidth, playHeight) {
      const { arenaInset, player } = window.GAME_CONFIG;

      this.radius = player.radius;
      this.maxHealth = player.maxHealth;
      this.health = player.maxHealth;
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
      this.absorbSuccessTimer = 0;
      this.releaseTimer = 0;
      this.chargePulseTime = 0;
      this._spaceWasDown = false;
    }

    get isAbsorbing() {
      return this.absorbTimer > 0;
    }

    onAbsorbSuccess() {
      this.hasAbsorbed = true;
      this.absorbTimer = 0;
      this.absorbSuccessTimer = 0.28;
    }

    onProjectileHit() {
      this.health = Math.max(0, this.health - 1);
      this.hitFlashTimer = window.GAME_CONFIG.player.hitFlashDuration;
    }

    update(dt, input, playerProjectiles, sfx) {
      const { player, playerProjectile } = window.GAME_CONFIG;

      this.chargePulseTime += dt;

      if (this.hitFlashTimer > 0) {
        this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
      }
      if (this.absorbTimer > 0) {
        this.absorbTimer = Math.max(0, this.absorbTimer - dt);
      }
      if (this.absorbCooldownTimer > 0) {
        this.absorbCooldownTimer = Math.max(0, this.absorbCooldownTimer - dt);
      }
      if (this.absorbSuccessTimer > 0) {
        this.absorbSuccessTimer = Math.max(0, this.absorbSuccessTimer - dt);
      }
      if (this.releaseTimer > 0) {
        this.releaseTimer = Math.max(0, this.releaseTimer - dt);
      }

      const spaceDown = input.isKeyDown('Space');
      if (spaceDown && !this._spaceWasDown) {
        if (this.hasAbsorbed && playerProjectiles) {
          playerProjectiles.push(
            new window.Projectile(this.x, this.y - this.radius, 0, -playerProjectile.speed, 'player')
          );
          this.hasAbsorbed = false;
          this.releaseTimer = 0.22;
          if (sfx) sfx.playRelease();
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

      // Inner energy core (pulses when storing a charge)
      const coreScale = this.hasAbsorbed ? 1 + Math.sin(this.chargePulseTime * 8) * 0.2 : 1;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.32 * coreScale, 0, Math.PI * 2);
      ctx.fillStyle = this.hasAbsorbed ? player.absorbedColor : player.coreColor;
      ctx.fill();

      // Orbiting charge indicator + diamond emblem while storing a projectile
      if (this.hasAbsorbed) {
        const orbitAngle = this.chargePulseTime * 4;
        const ox = Math.cos(orbitAngle) * (radius + 10);
        const oy = Math.sin(orbitAngle) * (radius + 10);
        ctx.beginPath();
        ctx.arc(ox, oy, 4, 0, Math.PI * 2);
        ctx.fillStyle = player.absorbedColor;
        ctx.fill();

        // Inner diamond emblem (non-color charge indicator)
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(6, 0);
        ctx.lineTo(0, 6);
        ctx.lineTo(-6, 0);
        ctx.closePath();
        ctx.fillStyle = '#070a10';
        ctx.fill();
      }

      // Brief imploding ring effect on successful absorb
      if (this.absorbSuccessTimer > 0) {
        const progress = 1 - this.absorbSuccessTimer / 0.28;
        const ringRadius = (radius + 22) * (1 - progress * 0.7);
        ctx.beginPath();
        ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
        ctx.strokeStyle = player.absorbedColor;
        ctx.globalAlpha = 1 - progress;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Brief upward flare & ring on releasing projectile
      if (this.releaseTimer > 0) {
        const progress = 1 - this.releaseTimer / 0.22;
        ctx.beginPath();
        ctx.arc(0, -radius - progress * 14, 8 * (1 - progress) + 4, 0, Math.PI * 2);
        ctx.strokeStyle = player.absorbedColor;
        ctx.globalAlpha = 1 - progress;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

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
