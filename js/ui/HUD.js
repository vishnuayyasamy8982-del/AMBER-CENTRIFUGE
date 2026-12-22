/**
 * Heads-Up Display (HUD) and engine status overlay.
 */
export class HUD {
  /**
   * @param {number} _dt
   * @param {import('../engine/Game.js').Game} _game
   */
  update(_dt, _game) {}

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../engine/Game.js').Game} game
   */
  render(ctx, game) {
    const { width, height, fps } = game;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.24;

    ctx.save();
    ctx.textAlign = "center";

    ctx.fillStyle = "#fef3c7";
    ctx.font = "600 22px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("AMBER CENTRIFUGE (G1288)", cx, cy + radius + 48);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "500 13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("CORE GAME ENGINE — READY", cx, cy + radius + 72);

    // Top-left telemetry
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(254, 243, 199, 0.65)";
    ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(`FPS: ${fps}`, 16, 24);

    ctx.restore();
  }
}
