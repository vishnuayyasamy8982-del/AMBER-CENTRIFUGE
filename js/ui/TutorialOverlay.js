const TUT_KEY = "amber_centrifuge_tutorial_done";

const STEPS = [
  {
    title: "WELCOME TO AMBER CENTRIFUGE",
    body: "Rotate Density Drums A and B using [A/Q], [D/E], or by Clicking/Tapping them.",
  },
  {
    title: "ORE SEPARATION",
    body: "Light ores (Amber, Quartz) separate via Drum A. Heavy ores (Pyrite, Slag, Obsidian) via Drum B.",
  },
  {
    title: "CONVEYOR REVERSAL",
    body: "Every 3 drum activations reverses the conveyor direction!",
  },
  {
    title: "RESIN HAZARDS & HEALTH",
    body: "Falling resin contaminates ores and drains HP. Collect Shield, Speed, Slow-Mo & Bonus orbs!",
  },
];

/**
 * Interactive step-by-step tutorial overlay for new players.
 */
export class TutorialOverlay {
  constructor() {
    this.active = !this.isCompleted();
    this.stepIndex = 0;
    this.skipBtn = { x: 410, y: 420, w: 180, h: 46 };
    this.nextBtn = { x: 690, y: 420, w: 180, h: 46 };
  }

  isCompleted() {
    try {
      return localStorage.getItem(TUT_KEY) === "1";
    } catch {
      return false;
    }
  }

  markCompleted() {
    this.active = false;
    try {
      localStorage.setItem(TUT_KEY, "1");
    } catch {
      // ignore
    }
  }

  onPointerDown(x, y) {
    if (!this.active) return false;
    const s = this.skipBtn;
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      this.markCompleted();
      return true;
    }
    const n = this.nextBtn;
    if (x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h) {
      if (this.stepIndex < STEPS.length - 1) {
        this.stepIndex += 1;
      } else {
        this.markCompleted();
      }
      return true;
    }
    return true;
  }

  render(ctx, width, height) {
    if (!this.active) return;
    const step = STEPS[this.stepIndex];
    const cx = width / 2;

    ctx.save();
    ctx.fillStyle = "rgba(11, 9, 7, 0.78)";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(24, 18, 12, 0.96)";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(340, 210, 600, 280, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#fbbf24";
    ctx.font = "800 22px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(step.title, cx, 265);

    ctx.fillStyle = "#fef3c7";
    ctx.font = "500 16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(step.body, cx, 325);

    ctx.fillStyle = "rgba(254, 243, 199, 0.6)";
    ctx.font = "13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(`STEP ${this.stepIndex + 1} OF ${STEPS.length}`, cx, 375);

    // SKIP button
    const s = this.skipBtn;
    ctx.fillStyle = "rgba(120, 113, 108, 0.25)";
    ctx.strokeStyle = "rgba(168, 162, 158, 0.6)";
    ctx.beginPath();
    ctx.roundRect(s.x, s.y, s.w, s.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef3c7";
    ctx.font = "700 16px 'Segoe UI', system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("SKIP", s.x + s.w / 2, s.y + s.h / 2 + 1);

    // CONTINUE button
    const n = this.nextBtn;
    ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
    ctx.strokeStyle = "#fbbf24";
    ctx.beginPath();
    ctx.roundRect(n.x, n.y, n.w, n.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef3c7";
    ctx.fillText(
      this.stepIndex < STEPS.length - 1 ? "CONTINUE" : "START",
      n.x + n.w / 2,
      n.y + n.h / 2 + 1
    );

    ctx.restore();
  }
}
