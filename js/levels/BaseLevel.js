/**
 * Base class for all game levels/scenes.
 */
export class BaseLevel {
  constructor() {
    this.game = null;
    this.entities = [];
  }

  /**
   * Called when the level is loaded into the Game instance.
   * @param {import('../engine/Game.js').Game} game
   */
  init(game) {
    this.game = game;
  }

  /**
   * Add an entity to this level.
   * @param {object} entity
   */
  addEntity(entity) {
    this.entities.push(entity);
    return entity;
  }

  /**
   * Remove all entities from this level.
   */
  clearEntities() {
    this.entities.length = 0;
  }

  /**
   * @param {number} _width
   * @param {number} _height
   */
  onResize(_width, _height) {}

  /**
   * @param {number} dt
   */
  update(dt) {
    for (const entity of this.entities) {
      if (typeof entity.update === "function") {
        entity.update(dt);
      }
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const entity of this.entities) {
      if (typeof entity.render === "function") {
        entity.render(ctx);
      }
    }
  }

  /**
   * Cleanup when switching levels.
   */
  destroy() {
    this.clearEntities();
    this.game = null;
  }
}
