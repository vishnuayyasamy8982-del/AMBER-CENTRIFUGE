/**
 * Heads-Up Display (HUD) and in-game overlay.
 */
export class HUD {
  constructor() {
    this.menuBtn = { x: 1140, y: 16, w: 120, h: 36 };
  }

  onPointerDown(x, y, game) {
    const b = this.menuBtn;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      game.audio?.playClick();
      game.openMainMenu();
      return true;
    }
    return false;
  }

  update(_dt, _game) {}

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../engine/Game.js').Game} game
   */
  render(ctx, game) {
    const { width, height, fps, currentLevel } = game;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.24;

    ctx.save();
    ctx.textAlign = "center";

    const title = currentLevel?.config?.name ?? "AMBER CENTRIFUGE (G1288)";
    const sub = currentLevel?.config?.difficulty
      ? `DIFFICULTY: ${currentLevel.config.difficulty}`
      : "CORE GAME ENGINE — READY";

    ctx.fillStyle = "#fef3c7";
    ctx.font = "600 22px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(title, cx, cy + radius + 48);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "500 13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(sub, cx, cy + radius + 72);

    // Top-left telemetry
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(254, 243, 199, 0.65)";
    ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(`FPS: ${fps}`, 16, 24);

    const drums = currentLevel?.core?.drums;
    if (drums) {
      ctx.fillText(
        `DRUM A: ${drums[0].activations}   |   DRUM B: ${drums[1].activations}`,
        16,
        44
      );
    }

    if (typeof currentLevel?.separatedCount === "number") {
      ctx.fillStyle = "#fbbf24";
      ctx.fillText(
        `SEPARATED: ${currentLevel.separatedCount} / ${currentLevel.totalOres}`,
        16,
        64
      );
      ctx.fillStyle = "#34d399";
      ctx.fillText(`COLLECTED: ${currentLevel.collectedCount ?? 0}`, 16, 84);

      const dirLabel =
        (currentLevel.targetDirection ?? 1) > 0 ? "FORWARD >>" : "<< REVERSE";
      ctx.fillStyle = "#f59e0b";
      ctx.fillText(`CONVEYOR: ${dirLabel}`, 16, 104);
    }

    if (currentLevel?.feedbackTimer > 0 && currentLevel.feedbackText) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#fef3c7";
      ctx.font = "700 16px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(currentLevel.feedbackText, cx, 42);
    }

    // Top-right MENU button
    const b = this.menuBtn;
    ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
    ctx.strokeStyle = "rgba(245, 158, 11, 0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef3c7";
    ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("MENU", b.x + b.w / 2, b.y + b.h / 2 + 1);

    // Bottom control hint
    ctx.fillStyle = "rgba(254, 243, 199, 0.5)";
    ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("[A/Q] DRUM A (CW/CCW)  •  [D/E] DRUM B (CCW/CW)  •  [CLICK] ROTATE  •  [ESC] MENU", width / 2, height - 20);

    ctx.restore();
  }
}
