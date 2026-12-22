import { BaseLevel } from "./BaseLevel.js";
import { CentrifugeCore } from "../entities/CentrifugeCore.js";

/**
 * Initial boot level displaying the Amber Centrifuge core.
 */
export class BootLevel extends BaseLevel {
  constructor() {
    super();
    this.core = null;
  }

  /**
   * @param {import('../engine/Game.js').Game} game
   */
  init(game) {
    super.init(game);
    const cx = game.width / 2;
    const cy = game.height / 2;
    const radius = Math.min(game.width, game.height) * 0.24;

    this.core = new CentrifugeCore(cx, cy, radius);
    this.addEntity(this.core);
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
