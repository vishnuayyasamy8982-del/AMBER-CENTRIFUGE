/**
 * Centralized Game Engine for AMBER CENTRIFUGE (G1288)
 * Manages the requestAnimationFrame loop, delta-time, responsive
 * aspect-ratio canvas scaling, active level, and UI overlay.
 */
export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [options]
   * @param {number} [options.logicalWidth=1280] - Logical 2D game width
   * @param {number} [options.logicalHeight=720] - Logical 2D game height
   * @param {number} [options.maxDeltaTime=0.1] - Maximum dt in seconds
   */
  constructor(canvas, options = {}) {
    if (!canvas) {
      throw new Error("Game requires a valid HTMLCanvasElement.");
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.maxDeltaTime = options.maxDeltaTime ?? 0.1;

    this.width = options.logicalWidth ?? 1280;
    this.height = options.logicalHeight ?? 720;
    this.aspectRatio = this.width / this.height;
    this.displayWidth = this.width;
    this.displayHeight = this.height;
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
   * Resize the canvas responsively while maintaining the 2D logical aspect ratio.
   */
  resize() {
    const viewportW = Math.max(1, window.innerWidth);
    const viewportH = Math.max(1, window.innerHeight);
    const viewportRatio = viewportW / viewportH;

    let targetW;
    let targetH;
    if (viewportRatio > this.aspectRatio) {
      targetH = viewportH;
      targetW = targetH * this.aspectRatio;
    } else {
      targetW = viewportW;
      targetH = targetW / this.aspectRatio;
    }

    this.displayWidth = Math.floor(targetW);
    this.displayHeight = Math.floor(targetH);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = `${this.displayWidth}px`;
    this.canvas.style.height = `${this.displayHeight}px`;
    this.canvas.width = Math.max(1, Math.floor(this.displayWidth * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.displayHeight * this.dpr));

    const scaleX = this.canvas.width / this.width;
    const scaleY = this.canvas.height / this.height;
    this.ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    this.ctx.imageSmoothingEnabled = true;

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
   * Render the current frame in logical 2D coordinates.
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
