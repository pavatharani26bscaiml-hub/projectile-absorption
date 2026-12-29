(() => {
  /**
   * Secondary environmental switch in Level 2.
   * Activated when hit by a player's released projectile.
   */
  class EnvSwitch {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.radius = 16;
      this.activated = false;
      this.pulseTime = 0;
    }

    activate() {
      this.activated = true;
    }

    reset() {
      this.activated = false;
    }

    update(dt) {
      this.pulseTime += dt;
    }

    render(ctx) {
      const { x, y, radius, activated } = this;
      const pulse = 1 + Math.sin(this.pulseTime * 5) * 0.08;

      ctx.save();
      ctx.translate(x, y);

      // Outer ring
      ctx.beginPath();
      ctx.arc(0, 0, radius * pulse, 0, Math.PI * 2);
      ctx.fillStyle = activated ? 'rgba(52, 211, 153, 0.2)' : 'rgba(148, 163, 184, 0.12)';
      ctx.fill();
      ctx.strokeStyle = activated ? '#34d399' : '#94a3b8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner node with non-color icon
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = activated ? '#34d399' : '#64748b';
      ctx.fill();

      ctx.fillStyle = '#070a10';
      ctx.font = '700 11px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activated ? '✓' : '×', 0, 0.5);

      // Visible state label
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = activated ? '#34d399' : '#cbd5e1';
      ctx.font = '700 11px system-ui, -apple-system, sans-serif';
      ctx.fillText(activated ? 'ACTIVE' : 'LOCKED', 0, radius + 15);

      ctx.restore();
    }
  }

  window.EnvSwitch = EnvSwitch;
})();
