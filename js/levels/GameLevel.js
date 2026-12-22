import { BaseLevel } from "./BaseLevel.js";
import { AmberEnvironment } from "../entities/AmberEnvironment.js";
import { CentrifugeCore } from "../entities/CentrifugeCore.js";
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
    this.ores = [];
    this.separatedCount = 0;
    this.totalOres = 0;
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

    this.ores = generateOreBatch(this.config.id, cx, cy, radius * 0.9);
    this.totalOres = this.ores.length;
    this.separatedCount = 0;
  }

  update(dt) {
    super.update(dt);
    const maxOrbit = (this.core?.radius ?? 160) * 0.9;
    const drumPositions = this.core?.getDrumPositions() ?? [];

    for (const ore of this.ores) {
      ore.update(dt, maxOrbit);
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
            const angle = Math.atan2(ore.y - this.core.y, ore.x - this.core.x);
            const tx = this.core.x + Math.cos(angle) * this.core.radius;
            const ty = this.core.y + Math.sin(angle) * this.core.radius;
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
    }
  }

  onKeyDown(key) {
    const k = key.toLowerCase();
    if (k === "a" || k === "1" || key === "arrowleft") {
      if (this.core?.rotateDrum("A", 1)) this.game?.audio?.playClick();
    } else if (k === "q") {
      if (this.core?.rotateDrum("A", -1)) this.game?.audio?.playClick();
    } else if (k === "d" || k === "2" || key === "arrowright") {
      if (this.core?.rotateDrum("B", -1)) this.game?.audio?.playClick();
    } else if (k === "e") {
      if (this.core?.rotateDrum("B", 1)) this.game?.audio?.playClick();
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
