import { BaseLevel } from "./BaseLevel.js";
import { AmberEnvironment } from "../entities/AmberEnvironment.js";
import { CentrifugeCore } from "../entities/CentrifugeCore.js";
import { CollectorRing } from "../entities/CollectorRing.js";
import { ResinDrop } from "../entities/ResinDrop.js";
import { PowerUp, POWERUP_TYPES } from "../entities/PowerUp.js";
import { ParticleSystem } from "../engine/ParticleSystem.js";
import { TutorialOverlay } from "../ui/TutorialOverlay.js";
import { generateOreBatch } from "../engine/OreGenerator.js";
import { getHighScore, saveHighScore, unlockNextLevel, saveLevelStars, DIFFICULTIES, getSelectedDifficulty } from "./LevelData.js";

/**
 * Playable level instance configured with progressive difficulty and
 * a unique underground amber cavern environment.
 */
export class GameLevel extends BaseLevel {
  /**
   * @param {object} levelConfig
   */
  constructor(levelConfig) {
    super();
    this.config = levelConfig;
    this.environment = null;
    this.core = null;
    this.collectors = [];
    this.ores = [];
    this.powerUps = [];
    this.particles = new ParticleSystem();
    this.tutorial = new TutorialOverlay();
    this.activePowerUps = {}; // { SPEED: remainingSec, SHIELD: remainingSec, SLOW_MO: remainingSec }
    this.powerUpTimer = 5;
    this.resinDrops = [];
    this.resinTimer = 0;
    this.resinWave = 0;
    this.maxHealth = 100;
    this.health = 100;
    this.damageFlash = 0;
    this.isGameOver = false;
    this.isLevelComplete = false;
    this.isPaused = false;
    this.starsEarned = 0;
    this.score = 0;
    this.highScore = 0;
    this.combo = 0;
    this.comboMultiplier = 1;
    this.scorePop = 0;
    this.separatedCount = 0;
    this.collectedCount = 0;
    this.totalOres = 0;
    this.feedbackText = "";
    this.feedbackTimer = 0;
    this.totalActivations = 0;
    this.targetDirection = 1;
    this.conveyorDirection = 1;
    this.resinDrops = [];
    this.powerUps = [];
    this.particles = new ParticleSystem();
    this.tutorial = new TutorialOverlay();
    this.activePowerUps = {};
    this.powerUpTimer = 5;
    this.resinTimer = 1.5;
    this.resinWave = 0;
    this.maxHealth = 100;
    this.health = 100;
    this.damageFlash = 0;
    this.isGameOver = false;
    this.isLevelComplete = false;
    this.isPaused = false;
    this.starsEarned = 0;
    this.score = 0;
    this.highScore = getHighScore(this.config.id);
    this.combo = 0;
    this.comboMultiplier = 1;
    this.scorePop = 0;
  }

  _checkLevelCompletion() {
    if (this.isLevelComplete || this.isGameOver) return;
    const ratio = this.difficulty?.targetRatio ?? 0.6;
    const targetOres = Math.max(3, Math.ceil(this.totalOres * ratio));
    if (this.collectedCount >= targetOres) {
      this.isLevelComplete = true;
      const targetScore = this.config.targetScore ?? 500;
      if (this.score >= targetScore && this.health >= 80) {
        this.starsEarned = 3;
      } else if (this.score >= targetScore * 0.6 || this.health >= 50) {
        this.starsEarned = 2;
      } else {
        this.starsEarned = 1;
      }
      saveLevelStars(this.config.id, this.starsEarned);
      unlockNextLevel(this.config.id);
      this.game?.achievements?.onLevelComplete(this.config.id, this.health, this.maxHealth);
    }
  }

  togglePause() {
    if (this.isGameOver || this.isLevelComplete) return;
    this.isPaused = !this.isPaused;
  }

  _takeDamage(amount) {
    if (this.isGameOver || this.isLevelComplete || this.isPaused || this.tutorial?.active) return;
    this.health = Math.max(0, this.health - amount);
    this.damageFlash = 1;
    if (this.health <= 0) {
      this.isGameOver = true;
    }
  }

  _spawnResinPattern() {
    const cx = this.core?.x ?? 640;
    const spread = (this.core?.radius ?? 160) * 0.85;
    const speed = (110 + this.config.id * 28) * (this.difficulty?.resinSpeed ?? 1);
    const lvl = this.config.id;
    this.resinWave += 1;

    if (lvl === 1) {
      // Single centered/random drop
      this.resinDrops.push(
        new ResinDrop(cx + (Math.random() - 0.5) * spread, -20, speed, 8)
      );
    } else if (lvl === 2) {
      // Alternating left/right drops
      const side = this.resinWave % 2 === 0 ? -1 : 1;
      this.resinDrops.push(new ResinDrop(cx + side * spread * 0.55, -20, speed, 9));
    } else if (lvl === 3) {
      // Dual burst
      this.resinDrops.push(new ResinDrop(cx - spread * 0.5, -20, speed, 9));
      this.resinDrops.push(new ResinDrop(cx + spread * 0.5, -20, speed, 9));
    } else if (lvl === 4) {
      // 3-drop sweep
      for (let i = -1; i <= 1; i++) {
        this.resinDrops.push(new ResinDrop(cx + i * spread * 0.45, -20 - Math.abs(i) * 30, speed, 10));
      }
    } else {
      // Level 5: 4-drop resin storm
      for (let i = 0; i < 4; i++) {
        const offset = ((i / 3) - 0.5) * spread * 1.6;
        this.resinDrops.push(new ResinDrop(cx + offset, -20 - i * 25, speed * 1.1, 10));
      }
    }
  }

  /**
   * @param {import('../engine/Game.js').Game} game
   */
  init(game) {
    super.init(game);
    this.difficulty = DIFFICULTIES[getSelectedDifficulty()] ?? DIFFICULTIES.MEDIUM;

    this.environment = new AmberEnvironment(this.config, game.width, game.height);
    this.addEntity(this.environment);

    const cx = game.width / 2;
    const cy = game.height / 2;
    const radius = Math.min(game.width, game.height) * 0.24;

    this.core = new CentrifugeCore(
      cx,
      cy,
      radius,
      this.config.theme?.crystalColor ?? "#f59e0b"
    );
    this.core.spinSpeed = this.config.spinSpeed * this.difficulty.oreSpeed;
    this.addEntity(this.core);

    const collectorRadius = radius * 1.12;
    this.collectors = [
      new CollectorRing(
        {
          id: "LIGHT",
          label: "LIGHT COLLECTOR",
          acceptedTypes: ["PURE_AMBER", "QUARTZ"],
          startAngle: Math.PI * 0.6,
          endAngle: Math.PI * 1.4,
          color: "#fbbf24",
        },
        cx,
        cy,
        collectorRadius
      ),
      new CollectorRing(
        {
          id: "HEAVY",
          label: "HEAVY COLLECTOR",
          acceptedTypes: ["PYRITE", "COPPER_SLAG", "OBSIDIAN"],
          startAngle: -Math.PI * 0.4,
          endAngle: Math.PI * 0.4,
          color: "#ea580c",
        },
        cx,
        cy,
        collectorRadius
      ),
    ];
    for (const c of this.collectors) {
      this.addEntity(c);
    }

    this.ores = generateOreBatch(this.config.id, cx, cy, radius * 0.9);
    this.totalOres = this.ores.length;
    this.separatedCount = 0;
    this.collectedCount = 0;
    this.totalActivations = 0;
    this.targetDirection = 1;
    this.conveyorDirection = 1;
    this.resinDrops = [];
    this.powerUps = [];
    this.particles = new ParticleSystem();
    this.tutorial = new TutorialOverlay();
    this.activePowerUps = {};
    this.powerUpTimer = 5;
    this.resinTimer = 1.5;
    this.resinWave = 0;
    this.maxHealth = 100;
    this.health = 100;
    this.damageFlash = 0;
    this.isGameOver = false;
    this.isLevelComplete = false;
    this.isPaused = false;
    this.starsEarned = 0;
    this.score = 0;
    this.highScore = getHighScore(this.config.id);
    this.combo = 0;
    this.comboMultiplier = 1;
    this.scorePop = 0;
  }

  _checkLevelCompletion() {
    if (this.isLevelComplete || this.isGameOver) return;
    const ratio = this.difficulty?.targetRatio ?? 0.6;
    const targetOres = Math.max(3, Math.ceil(this.totalOres * ratio));
    if (this.collectedCount >= targetOres) {
      this.isLevelComplete = true;
      const targetScore = this.config.targetScore ?? 500;
      if (this.score >= targetScore && this.health >= 80) {
        this.starsEarned = 3;
      } else if (this.score >= targetScore * 0.6 || this.health >= 50) {
        this.starsEarned = 2;
      } else {
        this.starsEarned = 1;
      }
      saveLevelStars(this.config.id, this.starsEarned);
      unlockNextLevel(this.config.id);
      this.game?.achievements?.onLevelComplete(this.config.id, this.health, this.maxHealth);
    }
  }

  togglePause() {
    if (this.isGameOver || this.isLevelComplete) return;
    this.isPaused = !this.isPaused;
  }

  _takeDamage(amount) {
    if (this.isGameOver || this.isLevelComplete || this.isPaused || this.tutorial?.active) return;
    this.health = Math.max(0, this.health - amount);
    this.damageFlash = 1;
    if (this.health <= 0) {
      this.isGameOver = true;
    }
  }

  _spawnResinPattern() {
    const cx = this.core?.x ?? 640;
    const spread = (this.core?.radius ?? 160) * 0.85;
    const speed = (110 + this.config.id * 28) * (this.difficulty?.resinSpeed ?? 1);
    const lvl = this.config.id;
    this.resinWave += 1;

    if (lvl === 1) {
      // Single centered/random drop
      this.resinDrops.push(
        new ResinDrop(cx + (Math.random() - 0.5) * spread, -20, speed, 8)
      );
    } else if (lvl === 2) {
      // Alternating left/right drops
      const side = this.resinWave % 2 === 0 ? -1 : 1;
      this.resinDrops.push(new ResinDrop(cx + side * spread * 0.55, -20, speed, 9));
    } else if (lvl === 3) {
      // Dual burst
      this.resinDrops.push(new ResinDrop(cx - spread * 0.5, -20, speed, 9));
      this.resinDrops.push(new ResinDrop(cx + spread * 0.5, -20, speed, 9));
    } else if (lvl === 4) {
      // 3-drop sweep
      for (let i = -1; i <= 1; i++) {
        this.resinDrops.push(new ResinDrop(cx + i * spread * 0.45, -20 - Math.abs(i) * 30, speed, 10));
      }
    } else {
      // Level 5: 4-drop resin storm
      for (let i = 0; i < 4; i++) {
        const offset = ((i / 3) - 0.5) * spread * 1.6;
        this.resinDrops.push(new ResinDrop(cx + offset, -20 - i * 25, speed * 1.1, 10));
      }
    }
  }

  _recordDrumActivation() {
    this.totalActivations += 1;
    if (this.totalActivations % 3 === 0) {
      this.targetDirection *= -1;
      this.feedbackText =
        this.targetDirection > 0 ? "CONVEYOR: FORWARD >>" : "CONVEYOR: << REVERSE";
      this.feedbackTimer = 1.4;
    }
  }

  update(dt) {
    if (this.damageFlash > 0) {
      this.damageFlash = Math.max(0, this.damageFlash - dt * 3);
    }
    if (this.scorePop > 0) {
      this.scorePop = Math.max(0, this.scorePop - dt * 4);
    }
    if (this.isGameOver || this.isLevelComplete || this.isPaused || this.tutorial?.active) return;

    super.update(dt);
    this.particles.update(dt);
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }

    // Smoothly animate conveyor direction reversal
    this.conveyorDirection +=
      (this.targetDirection - this.conveyorDirection) * Math.min(1, dt * 5);

    // Power-up timers & spawning
    for (const key of Object.keys(this.activePowerUps)) {
      this.activePowerUps[key] -= dt;
      if (this.activePowerUps[key] <= 0) delete this.activePowerUps[key];
    }

    this.powerUpTimer -= dt;
    if (this.powerUpTimer <= 0 && this.powerUps.length < 2) {
      const cfg = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
      const angle = Math.random() * Math.PI * 2;
      const dist = (this.core?.radius ?? 160) * 0.56;
      this.powerUps.push(
        new PowerUp(
          cfg,
          (this.core?.x ?? 640) + Math.cos(angle) * dist,
          (this.core?.y ?? 360) + Math.sin(angle) * dist
        )
      );
      this.powerUpTimer = 9;
    }

    const drumPositions = this.core?.getDrumPositions() ?? [];
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const pu = this.powerUps[i];
      pu.update(dt);
      for (const pos of drumPositions) {
        const dx = pu.x - pos.x;
        const dy = pu.y - pos.y;
        const hitDist = pu.radius + pos.r;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          if (pu.id === "BONUS_SCORE") {
            this.score += 250;
            this.scorePop = 1;
            this.highScore = saveHighScore(this.config.id, this.score);
          } else {
            this.activePowerUps[pu.id] = pu.duration;
          }
          this.feedbackText = `POWER-UP: ${pu.label}`;
          this.feedbackTimer = 1.4;
          this.game?.audio?.playCollect();
          this.powerUps.splice(i, 1);
          break;
        }
      }
    }

    // Resin hazard spawning & collision
    this.resinTimer -= dt;
    if (this.resinTimer <= 0) {
      this._spawnResinPattern();
      const baseRate = Math.max(1.1, 3.2 - this.config.id * 0.4);
      this.resinTimer = baseRate * (this.difficulty?.resinRate ?? 1);
    }

    const resinDt = this.activePowerUps.SLOW_MO ? dt * 0.45 : dt;
    for (let i = this.resinDrops.length - 1; i >= 0; i--) {
      const drop = this.resinDrops[i];
      drop.update(resinDt, this.game?.height ?? 720);
      if (!drop.active) {
        this.resinDrops.splice(i, 1);
        continue;
      }

      for (const ore of this.ores) {
        if (ore.state !== "ORBIT") continue;
        const dx = ore.x - drop.x;
        const dy = ore.y - drop.y;
        const hitDist = ore.radius + drop.radius;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          if (this.activePowerUps.SHIELD) {
            drop.active = false;
            this.feedbackText = "SHIELD BLOCKED RESIN!";
            this.feedbackTimer = 1.0;
          } else if (ore.contaminate()) {
            drop.active = false;
            this.particles.emitBurst(ore.x, ore.y, "#ef4444", 16, 180);
            this.game?.triggerShake(7, 0.22);
            this._takeDamage(15 + this.config.id * 3);
            this.game?.audio?.playResinHit();
            this.combo = 0;
            this.comboMultiplier = 1;
            this.feedbackText = "RESIN CONTAMINATION! COMBO RESET";
            this.feedbackTimer = 1.4;
          }
          break;
        }
      }
    }

    const speedMult = this.activePowerUps.SPEED ? 1.5 : 1;
    const maxOrbit = (this.core?.radius ?? 160) * 0.9;

    for (const ore of this.ores) {
      const prevState = ore.state;
      ore.update(dt * speedMult, maxOrbit, this.conveyorDirection);

      if (prevState === "SEPARATING" && ore.state === "COLLECTED") {
        const isLight = ore.density < 2.2;
        const targetCollector = isLight ? this.collectors[0] : this.collectors[1];
        if (targetCollector?.accepts(ore.type)) {
          targetCollector.triggerCollect();
          this.particles.emitBurst(ore.x, ore.y, ore.color, 14, 150);
          this.game?.audio?.playCollect();
          this.collectedCount += 1;
          this.combo += 1;
          this.comboMultiplier = 1 + Math.floor(this.combo / 2) * 0.5;
          const pts = Math.round(100 * this.comboMultiplier);
          this.score += pts;
          this.scorePop = 1;
          this.highScore = saveHighScore(this.config.id, this.score);
          this.game?.achievements?.onOreCollected(this.score, this.combo);
          this.feedbackText = `+${pts} ${ore.type.replace("_", " ")} (x${this.comboMultiplier})`;
          this.feedbackTimer = 1.2;
          this._checkLevelCompletion();
        } else {
          targetCollector?.triggerReject();
          this.combo = 0;
          this.comboMultiplier = 1;
          this.feedbackText = `REJECTED: ${ore.type.replace("_", " ")}`;
          this.feedbackTimer = 1.2;
        }
        continue;
      }

      if (ore.state !== "ORBIT") continue;

      for (const pos of drumPositions) {
        const dx = ore.x - pos.x;
        const dy = ore.y - pos.y;
        const hitDist = ore.radius + pos.r;
        if (dx * dx + dy * dy <= hitDist * hitDist) {
          const isLight = ore.density < 2.2;
          const matchesDrum =
            (pos.drum.id === "A" && isLight) || (pos.drum.id === "B" && !isLight);

          if (matchesDrum) {
            const targetCollector = isLight ? this.collectors[0] : this.collectors[1];
            const midAngle = (targetCollector.startAngle + targetCollector.endAngle) / 2;
            const tx = targetCollector.cx + Math.cos(midAngle) * targetCollector.radius;
            const ty = targetCollector.cy + Math.sin(midAngle) * targetCollector.radius;
            ore.startSeparation(tx, ty);
            this.separatedCount += 1;
            this.game?.audio?.playClick();
          } else {
            ore.deflect();
            this.game?.audio?.playDeflect();
          }
          break;
        }
      }
    }
  }

  render(ctx) {
    super.render(ctx);
    for (const ore of this.ores) {
      ore.render(ctx);
    }
    for (const pu of this.powerUps) {
      pu.render(ctx);
    }
    for (const drop of this.resinDrops) {
      drop.render(ctx);
    }
    this.particles.render(ctx);
  }

  onPointerMove(x, y) {
    if (this.isPaused || this.isGameOver || this.isLevelComplete) return;
    this.core?.onPointerMove(x, y);
    if (this.game?.canvas && this.core) {
      this.game.canvas.style.cursor = this.core.isAnyDrumHovered()
        ? "pointer"
        : "default";
    }
  }

  onPointerDown(x, y) {
    if (this.isPaused || this.isGameOver || this.isLevelComplete) return;
    const hitId = this.core?.onPointerDown(x, y);
    if (hitId) {
      this.game?.audio?.playDrumRotate();
      this._recordDrumActivation();
    }
  }

  onKeyDown(key) {
    if (this.isPaused) return;
    const k = key.toLowerCase();
    if (this.isGameOver) {
      if (k === "r") {
        this.game?.startLevel(this.config.id);
      }
      return;
    }
    if (k === "a" || k === "1" || key === "arrowleft") {
      if (this.core?.rotateDrum("A", 1)) {
        this.game?.audio?.playDrumRotate();
        this._recordDrumActivation();
      }
    } else if (k === "q") {
      if (this.core?.rotateDrum("A", -1)) {
        this.game?.audio?.playDrumRotate();
        this._recordDrumActivation();
      }
    } else if (k === "d" || k === "2" || key === "arrowright") {
      if (this.core?.rotateDrum("B", -1)) {
        this.game?.audio?.playDrumRotate();
        this._recordDrumActivation();
      }
    } else if (k === "e") {
      if (this.core?.rotateDrum("B", 1)) {
        this.game?.audio?.playDrumRotate();
        this._recordDrumActivation();
      }
    }
  }

  /**
   * @param {number} width
   * @param {number} height
   */
  onResize(width, height) {
    if (!this.core) return;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.24;
    this.core.setBounds(cx, cy, radius);
  }
}
