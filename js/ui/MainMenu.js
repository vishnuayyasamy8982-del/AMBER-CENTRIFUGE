import { LEVELS, isLevelUnlocked, getLevelStars, DIFFICULTIES, getSelectedDifficulty, setSelectedDifficulty } from "../levels/LevelData.js";
import { SaveManager } from "../engine/SaveManager.js";
import { ACHIEVEMENTS } from "../engine/AchievementManager.js";

/**
 * Interactive Main Menu, Level Selection, and Settings UI.
 */
export class MainMenu {
  /**
   * @param {import('../engine/Game.js').Game} game
   */
  constructor(game) {
    this.game = game;
    this.saveManager = new SaveManager();
    this.screen = "LOADING"; // "LOADING" | "MENU" | "LEVELS" | "ACHIEVEMENTS" | "SETTINGS" | "CREDITS"
    this.loadingProgress = 0;
    this.confirmReset = false;
    this.time = 0;
    this.pointer = { x: -1, y: -1 };

    this.particles = Array.from({ length: 36 }, () => ({
      x: Math.random() * 1280,
      y: Math.random() * 720,
      r: 1.5 + Math.random() * 2.5,
      vy: 12 + Math.random() * 24,
      alpha: 0.15 + Math.random() * 0.45,
    }));

    this.buttons = [];
    this._buildScreenButtons();
  }

  _buildScreenButtons() {
    if (this.screen === "MENU") {
      const cx = 640;
      const hasProg = this.saveManager.hasProgress();
      this.buttons = [];
      let y = hasProg ? 300 : 340;
      if (hasProg) {
        this.buttons.push(
          this._makeButton("CONTINUE", cx - 140, y, 280, 52, () => {
            this.game.startLevel(this.saveManager.getContinueLevel());
          })
        );
        y += 68;
      }
      this.buttons.push(
        this._makeButton("PLAY", cx - 140, y, 280, 52, () => {
          this.game.startLevel(1);
        }),
        this._makeButton("LEVELS", cx - 140, y + 68, 280, 52, () => {
          this.screen = "LEVELS";
          this._buildScreenButtons();
        }),
        this._makeButton("ACHIEVEMENTS", cx - 140, y + 136, 280, 52, () => {
          this.screen = "ACHIEVEMENTS";
          this._buildScreenButtons();
        }),
        this._makeButton("SETTINGS", cx - 140, y + 204, 280, 52, () => {
          this.confirmReset = false;
          this.screen = "SETTINGS";
          this._buildScreenButtons();
        }),
        this._makeButton("DIFFICULTY", cx - 140, y + 272, 280, 44, () => {
          const order = Object.keys(DIFFICULTIES);
          const cur = getSelectedDifficulty();
          const next = order[(order.indexOf(cur) + 1) % order.length];
          setSelectedDifficulty(next);
        }),
        this._makeButton("CREDITS", cx - 140, y + 328, 280, 40, () => {
          this.screen = "CREDITS";
          this._buildScreenButtons();
        })
      );
    } else if (this.screen === "CREDITS") {
      this.buttons = [
        this._makeButton("BACK", 540, 560, 200, 48, () => {
          this.screen = "MENU";
          this._buildScreenButtons();
        }),
      ];
    } else if (this.screen === "LEVELS") {
      const startX = 140;
      const startY = 230;
      const cardW = 190;
      const cardH = 220;
      const gap = 12;

      this.buttons = LEVELS.map((lvl, idx) => {
        const unlocked = isLevelUnlocked(lvl.id);
        return this._makeButton(
          `LVL ${lvl.id}`,
          startX + idx * (cardW + gap),
          startY,
          cardW,
          cardH,
          () => {
            if (unlocked) {
              this.game.startLevel(lvl.id);
            }
          },
          { level: lvl, unlocked }
        );
      });

      this.buttons.push(
        this._makeButton("BACK", 540, 530, 200, 50, () => {
          this.screen = "MENU";
          this._buildScreenButtons();
        })
      );
    } else if (this.screen === "ACHIEVEMENTS") {
      this.buttons = [
        this._makeButton("BACK", 540, 580, 200, 48, () => {
          this.screen = "MENU";
          this._buildScreenButtons();
        }),
      ];
    } else if (this.screen === "ACHIEVEMENTS") {
      this._drawAchievements(ctx);
    } else if (this.screen === "SETTINGS") {
      const lx = 220;
      const rx = 740;
      this.buttons = [
        this._makeButton("MUSIC_TOGGLE", lx, 240, 280, 44, () => {
          const muted = this.game.audio?.toggleMute();
          if (this.game.settings) {
            this.game.settings.data.musicEnabled = !muted;
            this.game.settings.save();
          }
        }),
        this._makeButton("VOL_DOWN", lx, 298, 64, 40, () => {
          if (this.game.audio) {
            this.game.audio.setMusicVolume(this.game.audio.musicVolume - 0.1);
            if (this.game.settings) {
              this.game.settings.data.musicVolume = this.game.audio.musicVolume;
              this.game.settings.save();
            }
          }
        }),
        this._makeButton("VOL_UP", lx + 216, 298, 64, 40, () => {
          if (this.game.audio) {
            this.game.audio.setMusicVolume(this.game.audio.musicVolume + 0.1);
            if (this.game.settings) {
              this.game.settings.data.musicVolume = this.game.audio.musicVolume;
              this.game.settings.save();
            }
          }
        }),
        this._makeButton("SFX_TOGGLE", lx, 356, 280, 44, () => {
          const muted = this.game.audio?.toggleSfxMute();
          if (this.game.settings) {
            this.game.settings.data.sfxEnabled = !muted;
            this.game.settings.save();
          }
        }),
        this._makeButton("SFX_DOWN", lx, 414, 64, 40, () => {
          if (this.game.audio) {
            this.game.audio.setSfxVolume(this.game.audio.sfxVolume - 0.1);
            if (this.game.settings) {
              this.game.settings.data.sfxVolume = this.game.audio.sfxVolume;
              this.game.settings.save();
            }
          }
        }),
        this._makeButton("SFX_UP", lx + 216, 414, 64, 40, () => {
          if (this.game.audio) {
            this.game.audio.setSfxVolume(this.game.audio.sfxVolume + 0.1);
            if (this.game.settings) {
              this.game.settings.data.sfxVolume = this.game.audio.sfxVolume;
              this.game.settings.save();
            }
          }
        }),
        this._makeButton("FULLSCREEN", rx, 240, 300, 44, () => {
          this.game.toggleFullscreen();
        }),
        this._makeButton("QUALITY", rx, 300, 300, 44, () => {
          const order = ["LOW", "MEDIUM", "HIGH"];
          const cur = this.game.quality || "HIGH";
          const next = order[(order.indexOf(cur) + 1) % order.length];
          if (this.game.settings) {
            this.game.settings.data.quality = next;
            this.game.settings.save();
            this.game.settings.applyToGame(this.game);
          }
        }),
        this._makeButton("RESET_PROGRESS", rx, 500, 300, 42, () => {
          if (!this.confirmReset) {
            this.confirmReset = true;
          } else {
            this.saveManager.resetAll();
            this.confirmReset = false;
            this.screen = "MENU";
            this._buildScreenButtons();
          }
        }),
        this._makeButton("BACK", 540, 570, 200, 48, () => {
          this.confirmReset = false;
          this.screen = "MENU";
          this._buildScreenButtons();
        }),
      ];
    }
  }

  _makeButton(label, x, y, w, h, onClick, meta = null) {
    return { label, x, y, w, h, onClick, meta, hover: 0 };
  }

  onPointerMove(x, y) {
    this.pointer.x = x;
    this.pointer.y = y;
  }

  onPointerDown(x, y) {
    this.pointer.x = x;
    this.pointer.y = y;
    for (const btn of this.buttons) {
      if (this._hit(btn, x, y)) {
        this.game.audio?.playClick();
        btn.onClick();
        break;
      }
    }
  }

  _hit(btn, x, y) {
    return x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
  }

  update(dt) {
    this.time += dt;

    if (this.screen === "LOADING") {
      this.loadingProgress = Math.min(1, this.loadingProgress + dt * 1.4);
      if (this.loadingProgress >= 1) {
        this.screen = "MENU";
        this._buildScreenButtons();
      }
    }

    for (const p of this.particles) {
      p.y -= p.vy * dt;
      if (p.y < -10) {
        p.y = 730;
        p.x = Math.random() * 1280;
      }
    }

    for (const btn of this.buttons) {
      const hovered = this._hit(btn, this.pointer.x, this.pointer.y);
      const target = hovered ? 1 : 0;
      btn.hover += (target - btn.hover) * Math.min(1, dt * 12);
    }
  }

  render(ctx) {
    this._drawAnimatedBackground(ctx);

    if (this.screen === "LOADING") {
      this._drawLoading(ctx);
    } else if (this.screen === "MENU") {
      this._drawMainMenu(ctx);
    } else if (this.screen === "LEVELS") {
      this._drawLevelSelect(ctx);
    } else if (this.screen === "ACHIEVEMENTS") {
      this._drawAchievements(ctx);
    } else if (this.screen === "CREDITS") {
      this._drawCredits(ctx);
    } else if (this.screen === "SETTINGS") {
      this._drawSettings(ctx);
    }
  }

  _drawLoading(ctx) {
    this._drawTitle(ctx, "AMBER CENTRIFUGE", "INITIALIZING CONTAINMENT SYSTEMS...");
    ctx.save();
    ctx.fillStyle = "rgba(28, 25, 23, 0.85)";
    ctx.fillRect(440, 360, 400, 16);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(440, 360, 400 * this.loadingProgress, 16);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(440, 360, 400, 16);
    ctx.restore();
  }

  _drawCredits(ctx) {
    this._drawTitle(ctx, "CREDITS", "AMBER CENTRIFUGE (G1288) — v1.0.0");
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef3c7";
    ctx.font = "600 18px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("DESIGN & ENGINEERING: AMBER CENTRIFUGE TEAM", 640, 320);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "500 15px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("BUILT WITH HTML5 CANVAS, CSS3 & ES6 MODULES", 640, 360);
    ctx.fillStyle = "rgba(254, 243, 199, 0.7)";
    ctx.font = "14px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("THANK YOU FOR PLAYING!", 640, 410);
    ctx.restore();
    for (const btn of this.buttons) {
      this._drawButton(ctx, btn);
    }
  }

  _drawAnimatedBackground(ctx) {
    const grad = ctx.createRadialGradient(640, 360, 40, 640, 360, 720);
    grad.addColorStop(0, "#24170a");
    grad.addColorStop(1, "#0b0907");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    // Subtle rotating centrifuge rings in backdrop
    ctx.save();
    ctx.translate(640, 360);
    ctx.rotate(this.time * 0.15);
    ctx.strokeStyle = "rgba(245, 158, 11, 0.08)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 260, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([18, 14]);
    ctx.beginPath();
    ctx.arc(0, 0, 340, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Floating amber embers
    for (const p of this.particles) {
      ctx.fillStyle = `rgba(251, 191, 36, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawTitle(ctx, title, subtitle) {
    ctx.save();
    ctx.textAlign = "center";

    ctx.shadowColor = "rgba(245, 158, 11, 0.45)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "#fef3c7";
    ctx.font = "800 58px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(title, 640, 175);

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f59e0b";
    ctx.font = "600 16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(subtitle, 640, 214);
    ctx.restore();
  }

  _drawButton(ctx, btn, textOverride = null) {
    const scale = 1 + btn.hover * 0.04;
    const cx = btn.x + btn.w / 2;
    const cy = btn.y + btn.h / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    const alpha = 0.14 + btn.hover * 0.22;
    ctx.fillStyle = `rgba(245, 158, 11, ${alpha})`;
    ctx.strokeStyle = btn.hover > 0.2 ? "#fbbf24" : "rgba(245, 158, 11, 0.55)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(-btn.w / 2, -btn.h / 2, btn.w, btn.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef3c7";
    ctx.font = "700 20px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(textOverride ?? btn.label, 0, 1);

    ctx.restore();
  }

  _drawMainMenu(ctx) {
    this._drawTitle(ctx, "AMBER CENTRIFUGE", "UNIT G1288 — CONTAINMENT PROTOCOL");
    const diff = getSelectedDifficulty();
    for (const btn of this.buttons) {
      if (btn.label === "DIFFICULTY") {
        this._drawButton(ctx, btn, `DIFFICULTY: ${diff}`);
      } else {
        this._drawButton(ctx, btn);
      }
    }
  }

  _drawLevelSelect(ctx) {
    this._drawTitle(ctx, "SELECT SECTOR", "CHOOSE CONTAINMENT LEVEL");

    for (const btn of this.buttons) {
      if (!btn.meta) {
        this._drawButton(ctx, btn);
        continue;
      }

      const { level, unlocked } = btn.meta;
      const scale = unlocked ? 1 + btn.hover * 0.03 : 1;
      const cx = btn.x + btn.w / 2;
      const cy = btn.y + btn.h / 2;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      ctx.fillStyle = unlocked
        ? `rgba(245, 158, 11, ${0.12 + btn.hover * 0.18})`
        : "rgba(30, 24, 18, 0.7)";
      ctx.strokeStyle = unlocked
        ? btn.hover > 0.2
          ? "#fbbf24"
          : "rgba(245, 158, 11, 0.5)"
        : "rgba(120, 113, 108, 0.3)";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(-btn.w / 2, -btn.h / 2, btn.w, btn.h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = unlocked ? "#fbbf24" : "#78716c";
      ctx.font = "800 22px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`LEVEL 0${level.id}`, 0, -52);

      ctx.fillStyle = unlocked ? "#fef3c7" : "#a8a29e";
      ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(level.difficulty, 0, -16);

      ctx.fillStyle = unlocked ? "#34d399" : "#ef4444";
      ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(unlocked ? "UNLOCKED" : "LOCKED", 0, 38);

      const stars = getLevelStars(level.id);
      ctx.fillStyle = stars > 0 ? "#fbbf24" : "rgba(168, 162, 158, 0.35)";
      ctx.font = "700 18px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("★".repeat(stars) + "☆".repeat(3 - stars), 0, 72);

      ctx.restore();
    }
  }

  _drawAchievements(ctx) {
    this._drawTitle(ctx, "ACHIEVEMENTS", "MILESTONES & HONORS");
    const ach = this.game.achievements;
    const cols = 2;
    const cardW = 460;
    const cardH = 68;
    const startX = 160;
    const startY = 250;

    ACHIEVEMENTS.forEach((a, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cardW + 40);
      const y = startY + row * (cardH + 14);
      const unlocked = ach?.isUnlocked(a.id) ?? false;

      ctx.save();
      ctx.fillStyle = unlocked ? "rgba(245, 158, 11, 0.16)" : "rgba(30, 24, 18, 0.7)";
      ctx.strokeStyle = unlocked ? "#fbbf24" : "rgba(120, 113, 108, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = unlocked ? "#fbbf24" : "#78716c";
      ctx.font = "700 15px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(a.title, x + 16, y + 26);

      ctx.fillStyle = unlocked ? "#fef3c7" : "#a8a29e";
      ctx.font = "13px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(a.desc, x + 16, y + 48);

      ctx.textAlign = "right";
      ctx.fillStyle = unlocked ? "#34d399" : "#ef4444";
      ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(unlocked ? "UNLOCKED" : "LOCKED", x + cardW - 16, y + 26);
      ctx.restore();
    });

    for (const btn of this.buttons) {
      this._drawButton(ctx, btn);
    }
  }

  _drawSettings(ctx) {
    this._drawTitle(ctx, "SETTINGS", "AUDIO, DISPLAY & CONTROLS");

    const muted = this.game.audio?.isMuted ?? false;
    const sfxMuted = this.game.audio?.isSfxMuted ?? false;
    const musicPct = Math.round((this.game.audio?.musicVolume ?? 0.4) * 100);
    const sfxPct = Math.round((this.game.audio?.sfxVolume ?? 0.6) * 100);
    const isFs = Boolean(document.fullscreenElement);
    const quality = this.game.quality ?? "HIGH";

    for (const btn of this.buttons) {
      if (btn.label === "MUSIC_TOGGLE") {
        this._drawButton(ctx, btn, `MUSIC: ${muted ? "OFF" : "ON"}`);
      } else if (btn.label === "SFX_TOGGLE") {
        this._drawButton(ctx, btn, `SOUND FX: ${sfxMuted ? "OFF" : "ON"}`);
      } else if (btn.label === "FULLSCREEN") {
        this._drawButton(ctx, btn, `FULLSCREEN: ${isFs ? "ON" : "OFF"}`);
      } else if (btn.label === "QUALITY") {
        this._drawButton(ctx, btn, `QUALITY: ${quality}`);
      } else if (btn.label === "RESET_PROGRESS") {
        this._drawButton(
          ctx,
          btn,
          this.confirmReset ? "CONFIRM RESET?" : "RESET PROGRESS"
        );
      } else if (btn.label === "VOL_DOWN" || btn.label === "SFX_DOWN") {
        this._drawButton(ctx, btn, "-");
      } else if (btn.label === "VOL_UP" || btn.label === "SFX_UP") {
        this._drawButton(ctx, btn, "+");
      } else {
        this._drawButton(ctx, btn);
      }
    }

    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef3c7";
    ctx.font = "600 15px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(`MUSIC VOL: ${musicPct}%`, 360, 323);
    ctx.fillText(`SFX VOL: ${sfxPct}%`, 360, 439);

    // Keyboard control instructions
    ctx.textAlign = "left";
    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 15px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("CONTROLS:", 740, 382);
    ctx.fillStyle = "rgba(254, 243, 199, 0.85)";
    ctx.font = "14px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("• [A / Q] or [1]: Rotate Drum A (CW / CCW)", 740, 408);
    ctx.fillText("• [D / E] or [2]: Rotate Drum B (CCW / CW)", 740, 432);
    ctx.fillText("• [Click]: Rotate Drum / Select UI", 740, 456);
    ctx.fillText("• [ESC]: Pause / Resume   • [R]: Retry", 740, 480);
    ctx.restore();
  }
}
