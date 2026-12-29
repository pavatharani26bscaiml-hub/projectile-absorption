(() => {
  /**
   * Tracks keyboard and pointer input for the game.
   * Designed to be queried by Game.update(dt) in later phases.
   */
  class InputHandler {
    constructor(canvas) {
      this.canvas = canvas;
      this.keys = new Set();
      this.pointer = {
        x: 0,
        y: 0,
        isDown: false,
      };

      this._bindEvents();
    }

    _bindEvents() {
      window.addEventListener('keydown', (event) => {
        this.keys.add(event.code);
      });

      window.addEventListener('keyup', (event) => {
        this.keys.delete(event.code);
      });

      window.addEventListener('blur', () => {
        this.keys.clear();
        this.pointer.isDown = false;
      });

      this.canvas.addEventListener('pointermove', (event) => {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = window.GAME_CONFIG.logicalWidth / rect.width;
        const scaleY = window.GAME_CONFIG.logicalHeight / rect.height;
        this.pointer.x = (event.clientX - rect.left) * scaleX;
        this.pointer.y = (event.clientY - rect.top) * scaleY;
      });

      this.canvas.addEventListener('pointerdown', () => {
        this.pointer.isDown = true;
      });

      window.addEventListener('pointerup', () => {
        this.pointer.isDown = false;
      });
    }

    isKeyDown(code) {
      return this.keys.has(code);
    }
  }

  window.InputHandler = InputHandler;
})();
