/**
 * Dripping Resin Hazard entity.
 * Falls from the cavern ceiling through the centrifuge arena and contaminates ores on contact.
 */
export class ResinDrop {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} speed
   * @param {number} radius
   */
  constructor(x, y, speed, radius = 9) {
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.radius = radius;
    this.active = true;
    this.wobblePhase = Math.random() * Math.PI * 2;
  }

  update(dt, maxHeight = 720) {
    if (!this.active) return;
    this.wobblePhase += dt * 6;
    this.y += this.speed * dt;
    this.x += Math.sin(this.wobblePhase) * 12 * dt;

    if (this.y - this.radius > maxHeight) {
      this.active = false;
    }
  }

  render(ctx) {
    if (!this.active) return;
    const { x, y, radius } = this;

    ctx.save();
    ctx.translate(x, y);

    // Teardrop resin glob
    ctx.fillStyle = "rgba(217, 119, 6, 0.9)";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.5);
    ctx.quadraticCurveTo(radius, -radius * 0.2, radius, radius * 0.3);
    ctx.arc(0, radius * 0.3, radius, 0, Math.PI);
    ctx.quadraticCurveTo(-radius, -radius * 0.2, 0, -radius * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
