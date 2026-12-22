import { BaseLevel } from "./BaseLevel.js";
import { AmberEnvironment } from "../entities/AmberEnvironment.js";
import { CentrifugeCore } from "../entities/CentrifugeCore.js";
import { CollectorRing } from "../entities/CollectorRing.js";
import { generateOreBatch } from "../engine/OreGenerator.js";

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
    this.separatedCount = 0;
    this.collectedCount = 0;
    this.totalOres = 0;
    this.feedbackText = "";
    this.feedbackTimer = 0;
    this.totalActivations = 0;
    this.targetDirection = 1;
    this.conveyorDirection = 1;
  }

  /**
   * @param {import('../engine/Game.js').Game} game
   */
  init(game) {
    super.init(game);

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
    this.core.spinSpeed = this.config.spinSpeed;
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
    super.update(dt);
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }

    // Smoothly animate conveyor direction reversal
    this.conveyorDirection +=
      (this.targetDirection - this.conveyorDirection) * Math.min(1, dt * 5);

    const maxOrbit = (this.core?.radius ?? 160) * 0.9;
    const drumPositions = this.core?.getDrumPositions() ?? [];

    for (const ore of this.ores) {
      const prevState = ore.state;
      ore.update(dt, maxOrbit, this.conveyorDirection);

      if (prevState === "SEPARATING" && ore.state === "COLLECTED") {
        const isLight = ore.density < 2.2;
        const targetCollector = isLight ? this.collectors[0] : this.collectors[1];
        if (targetCollector?.accepts(ore.type)) {
          targetCollector.triggerCollect();
          this.collectedCount += 1;
          this.feedbackText = `+1 ${ore.type.replace("_", " ")}`;
          this.feedbackTimer = 1.2;
        } else {
          targetCollector?.triggerReject();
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
  }

  onPointerMove(x, y) {
    this.core?.onPointerMove(x, y);
    if (this.game?.canvas && this.core) {
      this.game.canvas.style.cursor = this.core.isAnyDrumHovered()
        ? "pointer"
        : "default";
    }
  }

  onPointerDown(x, y) {
    const hitId = this.core?.onPointerDown(x, y);
    if (hitId) {
      this.game?.audio?.playClick();
      this._recordDrumActivation();
    }
  }

  onKeyDown(key) {
    const k = key.toLowerCase();
    if (k === "a" || k === "1" || key === "arrowleft") {
      if (this.core?.rotateDrum("A", 1)) {
        this.game?.audio?.playClick();
        this._recordDrumActivation();
      }
    } else if (k === "q") {
      if (this.core?.rotateDrum("A", -1)) {
        this.game?.audio?.playClick();
        this._recordDrumActivation();
      }
    } else if (k === "d" || k === "2" || key === "arrowright") {
      if (this.core?.rotateDrum("B", -1)) {
        this.game?.audio?.playClick();
        this._recordDrumActivation();
      }
    } else if (k === "e") {
      if (this.core?.rotateDrum("B", 1)) {
        this.game?.audio?.playClick();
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
