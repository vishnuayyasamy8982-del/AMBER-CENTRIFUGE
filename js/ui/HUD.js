/**
 * Heads-Up Display (HUD) and in-game overlay.
 */
export class HUD {
  constructor() {
    this.menuBtn = { x: 1140, y: 16, w: 120, h: 36 };
    this.pauseBtn = { x: 1008, y: 16, w: 120, h: 36 };
    this.retryBtn = { x: 540, y: 400, w: 200, h: 52 };
    this.nextBtn = { x: 520, y: 420, w: 240, h: 52 };
    this.pauseMenuButtons = [
      { label: "RESUME", x: 520, y: 290, w: 240, h: 50, action: "resume" },
      { label: "RESTART", x: 520, y: 356, w: 240, h: 50, action: "restart" },
      { label: "MAIN MENU", x: 520, y: 422, w: 240, h: 50, action: "menu" },
    ];
  }

  onPointerDown(x, y, game) {
    const lvl = game.currentLevel;
    if (lvl?.tutorial?.active) {
      if (lvl.tutorial.onPointerDown(x, y)) {
        game.audio?.playClick();
        return true;
      }
    }
    if (lvl?.isPaused) {
      for (const btn of this.pauseMenuButtons) {
        if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
          game.audio?.playClick();
          if (btn.action === "resume") lvl.togglePause();
          else if (btn.action === "restart") game.startLevel(lvl.config.id);
          else if (btn.action === "menu") game.openMainMenu();
          return true;
        }
      }
      return true;
    }

    const p = this.pauseBtn;
    if (
      lvl &&
      !lvl.isGameOver &&
      !lvl.isLevelComplete &&
      x >= p.x &&
      x <= p.x + p.w &&
      y >= p.y &&
      y <= p.y + p.h
    ) {
      game.audio?.playClick();
      lvl.togglePause();
      return true;
    }
    if (game.currentLevel?.isLevelComplete) {
      const n = this.nextBtn;
      if (x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h) {
        game.audio?.playClick();
        const nextId = game.currentLevel.config.id + 1;
        if (nextId <= 5) {
          game.startLevel(nextId);
        } else {
          game.openMainMenu();
        }
        return true;
      }
    }
    if (game.currentLevel?.isGameOver) {
      const r = this.retryBtn;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        game.audio?.playClick();
        game.startLevel(game.currentLevel.config.id);
        return true;
      }
    }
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
    const sub = currentLevel?.difficulty?.label
      ? `DIFFICULTY: ${currentLevel.difficulty.label} (${currentLevel.config.difficulty})`
      : "CORE GAME ENGINE — READY";

    ctx.fillStyle = "#fef3c7";
    ctx.font = "600 22px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(title, cx, cy + radius + 48);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "500 13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(sub, cx, cy + radius + 72);

    // Top-left industrial telemetry panel
    ctx.fillStyle = "rgba(18, 14, 10, 0.72)";
    ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(8, 8, 286, currentLevel?.combo > 0 ? 220 : 196, 8);
    ctx.fill();
    ctx.stroke();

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

    // Health bar
    if (typeof currentLevel?.health === "number") {
      const hp = currentLevel.health;
      const maxHp = currentLevel.maxHealth || 100;
      const ratio = Math.max(0, Math.min(1, hp / maxHp));
      const barX = 16;
      const barY = 120;
      const barW = 180;
      const barH = 12;

      ctx.fillStyle = "rgba(28, 25, 23, 0.85)";
      ctx.fillRect(barX, barY, barW, barH);

      ctx.fillStyle = ratio <= 0.3 ? "#ef4444" : ratio <= 0.6 ? "#f59e0b" : "#34d399";
      ctx.fillRect(barX, barY, barW * ratio, barH);

      ctx.strokeStyle = "rgba(254, 243, 199, 0.4)";
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.fillStyle = "#fef3c7";
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`HP: ${hp}/${maxHp}`, barX + barW + 8, barY + 10);

      if (ratio > 0 && ratio <= 0.3) {
        ctx.fillStyle = "#ef4444";
        ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("LOW HEALTH WARNING!", barX, barY + 28);
      }

      // Score, Target, High Score, and Combo
      const popScale = 1 + (currentLevel.scorePop ?? 0) * 0.15;
      ctx.save();
      ctx.translate(barX, barY + 52);
      ctx.scale(popScale, popScale);
      ctx.fillStyle = "#fef3c7";
      ctx.font = "700 16px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(
        `SCORE: ${currentLevel.score ?? 0} / ${currentLevel.config?.targetScore ?? 500}`,
        0,
        0
      );
      ctx.restore();

      ctx.fillStyle = "rgba(254, 243, 199, 0.7)";
      ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`HIGH SCORE: ${currentLevel.highScore ?? 0}`, barX, barY + 72);

      if ((currentLevel.combo ?? 0) > 0) {
        ctx.fillStyle = "#fbbf24";
        ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText(
          `COMBO: ${currentLevel.combo} (x${currentLevel.comboMultiplier})`,
          barX,
          barY + 92
        );
      }

      // Active Power-Ups
      const activePU = currentLevel.activePowerUps;
      if (activePU) {
        let py = barY + 114;
        ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
        for (const [key, secs] of Object.entries(activePU)) {
          ctx.fillStyle = key === "SHIELD" ? "#34d399" : key === "SPEED" ? "#38bdf8" : "#a78bfa";
          ctx.fillText(`${key}: ${secs.toFixed(1)}s`, barX, py);
          py += 18;
        }
      }
    }

    // Damage flash overlay
    if (currentLevel?.damageFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${currentLevel.damageFlash * 0.28})`;
      ctx.fillRect(0, 0, width, height);
    }

    // Game Over overlay
    if (currentLevel?.isGameOver) {
      ctx.fillStyle = "rgba(11, 9, 7, 0.82)";
      ctx.fillRect(0, 0, width, height);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ef4444";
      ctx.font = "800 44px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("CONTAINMENT FAILED", cx, 310);

      ctx.fillStyle = "#fef3c7";
      ctx.font = "500 18px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("Press [R] or click RETRY to restart sector", cx, 355);

      const r = this.retryBtn;
      ctx.fillStyle = "rgba(245, 158, 11, 0.22)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef3c7";
      ctx.font = "700 20px 'Segoe UI', system-ui, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText("RETRY", r.x + r.w / 2, r.y + r.h / 2 + 1);
    }

    // Level Complete overlay
    if (currentLevel?.isLevelComplete) {
      ctx.fillStyle = "rgba(11, 9, 7, 0.85)";
      ctx.fillRect(0, 0, width, height);

      ctx.textAlign = "center";
      ctx.fillStyle = "#34d399";
      ctx.font = "800 44px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("SECTOR CLEARED", cx, 230);

      const stars = currentLevel.starsEarned ?? 1;
      ctx.fillStyle = "#fbbf24";
      ctx.font = "700 32px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("★".repeat(stars) + "☆".repeat(3 - stars), cx, 285);

      ctx.fillStyle = "#fef3c7";
      ctx.font = "600 18px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(
        `FINAL SCORE: ${currentLevel.score}   |   COLLECTED: ${currentLevel.collectedCount}`,
        cx,
        345
      );

      const n = this.nextBtn;
      ctx.fillStyle = "rgba(52, 211, 153, 0.22)";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(n.x, n.y, n.w, n.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef3c7";
      ctx.font = "700 18px 'Segoe UI', system-ui, sans-serif";
      ctx.textBaseline = "middle";
      const nextLabel = currentLevel.config.id < 5 ? "NEXT LEVEL" : "MAIN MENU";
      ctx.fillText(nextLabel, n.x + n.w / 2, n.y + n.h / 2 + 1);
    }

    // Pause Menu overlay
    if (currentLevel?.isPaused) {
      ctx.fillStyle = "rgba(11, 9, 7, 0.84)";
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = "rgba(24, 18, 12, 0.94)";
      ctx.strokeStyle = "rgba(245, 158, 11, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(440, 150, 400, 360, 12);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#fbbf24";
      ctx.font = "800 44px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("PAUSED", cx, 220);

      for (const btn of this.pauseMenuButtons) {
        ctx.fillStyle = "rgba(245, 158, 11, 0.18)";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fef3c7";
        ctx.font = "700 18px 'Segoe UI', system-ui, sans-serif";
        ctx.textBaseline = "middle";
        ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
      }
    }

    if (currentLevel?.feedbackTimer > 0 && currentLevel.feedbackText) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#fef3c7";
      ctx.font = "700 16px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(currentLevel.feedbackText, cx, 42);
    }

    // Top-right PAUSE & MENU buttons
    const p = this.pauseBtn;
    ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
    ctx.strokeStyle = "rgba(245, 158, 11, 0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef3c7";
    ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("PAUSE", p.x + p.w / 2, p.y + p.h / 2 + 1);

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

    // Achievement popup notification
    const pop = game.achievements?.activePopup;
    if (pop) {
      ctx.fillStyle = "rgba(28, 25, 23, 0.92)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(width - 330, 70, 310, 56, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#fbbf24";
      ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("ACHIEVEMENT UNLOCKED", width - 314, 90);
      ctx.fillStyle = "#fef3c7";
      ctx.font = "600 14px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(pop.title, width - 314, 110);
    }

    if (currentLevel?.tutorial?.active) {
      currentLevel.tutorial.render(ctx, width, height);
    }

    ctx.restore();
  }
}
