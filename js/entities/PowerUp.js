export const POWERUP_TYPES = [
  { id: "SPEED", label: "SPEED BOOST", icon: "S", color: "#38bdf8", duration: 6 },
  { id: "SHIELD", label: "RESIN SHIELD", icon: "H", color: "#34d399", duration: 7 },
  { id: "SLOW_MO", label: "SLOW MOTION", icon: "T", color: "#a78bfa", duration: 6 },
  { id: "BONUS_SCORE", label: "BONUS +250", icon: "+", color: "#fde047", duration: 0 },
];

/**
 * Collectible Power-Up orb that orbits inside the centrifuge.
 */
export class PowerUp {
  constructor(config, x, y) {
    this.id = config.id;
    this.label = config.label;
    this.icon = config.icon;
    this.color = config.color;
    this.duration = config.duration;
    this.x = x;
    this.y = y;
    this.radius = 14;
    this.active = true;
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
  }

  render(ctx) {
    if (!this.active) return;
    const pulse = 1 + 0.1 * Math.sin(this.time * 5);
    const r = this.radius * pulse;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer glow aura
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.9);
    grad.addColorStop(0, this.color);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(11, 9, 7, 0.85)";
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.color;
    ctx.font = "800 14px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.icon, 0, 1);

    ctx.restore();
  }
}
