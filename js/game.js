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

      this.state = 'ready'; // 'ready' | 'playing' | 'paused' | 'gameover'
      this.elapsedTime = 0;

      // Placeholder collections for future phases
      this.entities = [];
      this.projectiles = [];
    }

    /**
     * Advance simulation by dt seconds.
     */
    update(dt) {
      this.elapsedTime += dt;

      // Future phases:
      // - Handle player / absorber movement & shield/absorption state
      // - Spawn and update projectiles
      // - Resolve collisions & absorption mechanics
    }

    /**
     * Render the current frame to the 2D context.
     */
    render() {
      const { ctx, width, height } = this;
      const { colors } = window.GAME_CONFIG;

      // Clear frame
      ctx.fillStyle = colors.background;
      ctx.fillRect(0, 0, width, height);

      this._renderGrid(ctx, width, height, colors.grid);
      this._renderCenterCore(ctx, width / 2, height / 2, colors);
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
