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
  }

  update(dt) {
    super.update(dt);
    const maxOrbit = (this.core?.radius ?? 160) * 0.9;
    for (const ore of this.ores) {
      ore.update(dt, maxOrbit);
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
