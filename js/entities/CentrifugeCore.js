/**
 * Core animated centrifuge entity for AMBER CENTRIFUGE (G1288).
 */
export class CentrifugeCore {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} radius
   */
  constructor(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.rotation = 0;
    this.spinSpeed = 0.65;
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {number} radius
   */
  setBounds(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
  }

  /**
   * @param {number} dt
   */
  update(dt) {
    this.rotation += dt * this.spinSpeed;
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const { x, y, radius, rotation } = this;

    ctx.save();
    ctx.translate(x, y);

    // Outer containment ring
    ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating segmented ring
    ctx.save();
    ctx.rotate(rotation);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const start = (i * Math.PI) / 3 + 0.1;
      const end = start + Math.PI / 3 - 0.25;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.78, start, end);
      ctx.stroke();
    }
    ctx.restore();

    // Inner counter-rotating ring
    ctx.save();
    ctx.rotate(-rotation * 1.4);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Core glow
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, radius * 0.32);
    grad.addColorStop(0, "rgba(251, 191, 36, 0.85)");
    grad.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.32, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
