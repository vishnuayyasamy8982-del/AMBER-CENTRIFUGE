import { LEVELS } from "../levels/LevelData.js";
import { GameLevel } from "../levels/GameLevel.js";

/**
 * Centralized Game Engine for AMBER CENTRIFUGE (G1288)
 * Manages the requestAnimationFrame loop, delta-time, responsive
 * aspect-ratio canvas scaling, active level, and UI/menu state.
 */
export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [options]
   * @param {number} [options.logicalWidth=1280]
   * @param {number} [options.logicalHeight=720]
   * @param {number} [options.maxDeltaTime=0.1]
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

    this.mode = "MENU"; // "MENU" | "PLAYING"
    this.currentLevel = null;
    this.ui = null;
    this.menu = null;
    this.audio = null;
    this.settings = null;
    this.achievements = null;
    this.quality = "HIGH";
    this.shakeTime = 0;
    this.shakeIntensity = 0;

    this._onResize = this.resize.bind(this);
    this._onFrame = this._loop.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);
  }

  setUI(ui) {
    this.ui = ui;
  }

  setMenu(menu) {
    this.menu = menu;
  }

  setAudio(audio) {
    this.audio = audio;
  }

  setSettings(settings) {
    this.settings = settings;
    this.settings.applyToGame(this);
  }

  setAchievements(achievements) {
    this.achievements = achievements;
  }

  triggerShake(intensity = 6, duration = 0.2) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  openMainMenu() {
    this.mode = "MENU";
    this.audio?.setMusicMode("MENU");
  }

  startLevel(levelId) {
    const config = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
    this.loadLevel(new GameLevel(config));
    this.mode = "PLAYING";
    this.audio?.setMusicMode("PLAYING");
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
   * Convert client pointer coordinates to logical 2D canvas coordinates.
   */
  getLogicalPoint(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * this.width;
    const y = ((clientY - rect.top) / rect.height) * this.height;
    return { x, y };
  }

  _handlePointerMove(e) {
    const { x, y } = this.getLogicalPoint(e.clientX, e.clientY);
    if (this.mode === "MENU" && this.menu) {
      this.menu.onPointerMove(x, y);
    } else if (this.mode === "PLAYING" && this.currentLevel?.onPointerMove) {
      this.currentLevel.onPointerMove(x, y);
    }
  }

  _handlePointerDown(e) {
    this.audio?.unlock();
    const { x, y } = this.getLogicalPoint(e.clientX, e.clientY);
    if (this.mode === "MENU" && this.menu) {
      this.menu.onPointerDown(x, y);
    } else if (this.mode === "PLAYING") {
      if (this.ui?.onPointerDown?.(x, y, this)) return;
      this.currentLevel?.onPointerDown?.(x, y);
    }
  }

  _handleKeyDown(e) {
    this.audio?.unlock();
    if (e.key === "Escape" && this.mode === "PLAYING") {
      if (this.currentLevel && !this.currentLevel.isGameOver && !this.currentLevel.isLevelComplete) {
        this.audio?.playClick();
        this.currentLevel.togglePause();
      }
      return;
    }
    if (this.mode === "PLAYING" && this.currentLevel?.onKeyDown) {
      this.currentLevel.onKeyDown(e.key);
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
    const maxDpr = this.quality === "LOW" ? 1 : this.quality === "MEDIUM" ? 1.5 : 2;
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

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

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTimestamp = 0;
    window.addEventListener("resize", this._onResize);
    window.addEventListener("orientationchange", this._onResize);
    window.addEventListener("keydown", this._onKeyDown);
    this.canvas.addEventListener("pointermove", this._onPointerMove);
    this.canvas.addEventListener("pointerdown", this._onPointerDown);
    this.resize();
    this._rafId = requestAnimationFrame(this._onFrame);
  }

  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    window.removeEventListener("resize", this._onResize);
    window.removeEventListener("orientationchange", this._onResize);
    window.removeEventListener("keydown", this._onKeyDown);
    this.canvas.removeEventListener("pointermove", this._onPointerMove);
    this.canvas.removeEventListener("pointerdown", this._onPointerDown);
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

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

  update(dt) {
    this.elapsedTime += dt;
    this.achievements?.update(dt);
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }

    if (this.mode === "MENU" && this.menu) {
      this.menu.update(dt);
      return;
    }

    if (this.currentLevel) {
      this.currentLevel.update(dt);
    }

    if (this.ui && typeof this.ui.update === "function") {
      this.ui.update(dt, this);
    }
  }

  render() {
    const { ctx, width, height } = this;
    ctx.clearRect(0, 0, width, height);

    if (this.mode === "MENU" && this.menu) {
      this.menu.render(ctx);
      return;
    }

    ctx.fillStyle = "#120e0a";
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    if (this.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      ctx.translate(sx, sy);
    }

    if (this.currentLevel) {
      this.currentLevel.render(ctx);
    }
    ctx.restore();

    if (this.ui && typeof this.ui.render === "function") {
      this.ui.render(ctx, this);
    }
  }
}
