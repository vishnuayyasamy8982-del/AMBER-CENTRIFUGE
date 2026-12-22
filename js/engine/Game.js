/**
 * Centralized Game Engine for AMBER CENTRIFUGE (G1288)
 * Manages the requestAnimationFrame loop, delta-time, canvas sizing,
 * active level, and UI overlay.
 */
export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [options]
   * @param {number} [options.maxDeltaTime=0.1] - Maximum dt in seconds to prevent spiral of death
   */
  constructor(canvas, options = {}) {
    if (!canvas) {
      throw new Error("Game requires a valid HTMLCanvasElement.");
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.maxDeltaTime = options.maxDeltaTime ?? 0.1;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.isRunning = false;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.fps = 0;
    this._rafId = null;

    this.currentLevel = null;
    this.ui = null;

    this._onResize = this.resize.bind(this);
    this._onFrame = this._loop.bind(this);
  }

  /**
   * Attach a UI renderer/controller.
   * @param {object} ui
   */
  setUI(ui) {
    this.ui = ui;
  }

  /**
   * Load and initialize a level.
   * @param {import('../levels/BaseLevel.js').BaseLevel} level
   */
  loadLevel(level) {
    if (this.currentLevel && typeof this.currentLevel.destroy === "function") {
      this.currentLevel.destroy();
    }
    this.currentLevel = level;
    if (this.currentLevel && typeof this.currentLevel.init === "function") {
      this.currentLevel.init(this);
    }
  }

  /**
   * Resize the canvas to match its CSS layout size and device pixel ratio.
   */
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.currentLevel && typeof this.currentLevel.onResize === "function") {
      this.currentLevel.onResize(this.width, this.height);
    }
  }

  /**
   * Start the game loop.
   */
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTimestamp = 0;
    window.addEventListener("resize", this._onResize);
    this.resize();
    this._rafId = requestAnimationFrame(this._onFrame);
  }

  /**
   * Stop the game loop.
   */
  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    window.removeEventListener("resize", this._onResize);
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  /**
   * Internal requestAnimationFrame callback.
   * @param {number} timestamp
   */
  _loop(timestamp) {
    if (!this.isRunning) return;

    if (!this.lastTimestamp) {
      this.lastTimestamp = timestamp;
    }

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), this.maxDeltaTime);
    this.lastTimestamp = timestamp;

    if (rawDt > 0) {
      this.fps = Math.round(1 / rawDt);
    }

    this.update(dt);
    this.render();

    this._rafId = requestAnimationFrame(this._onFrame);
  }

  /**
   * Update game state for the current frame.
   * @param {number} dt - Delta time in seconds
   */
  update(dt) {
    this.elapsedTime += dt;

    if (this.currentLevel) {
      this.currentLevel.update(dt);
    }

    if (this.ui && typeof this.ui.update === "function") {
      this.ui.update(dt, this);
    }
  }

  /**
   * Render the current frame.
   */
  render() {
    const { ctx, width, height } = this;
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#120e0a";
    ctx.fillRect(0, 0, width, height);

    if (this.currentLevel) {
      this.currentLevel.render(ctx);
    }

    if (this.ui && typeof this.ui.render === "function") {
      this.ui.render(ctx, this);
    }
  }
}
