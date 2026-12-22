/**
 * Collectible Ore entity inside the Amber Centrifuge.
 * Moves with realistic orbital + density-driven centrifugal motion.
 */
export class Ore {
  /**
   * @param {object} config
   * @param {string} config.type
   * @param {string} config.color
   * @param {string} config.shape - "hex" | "diamond" | "triangle" | "octagon"
   * @param {number} config.density
   * @param {number} config.radius
   * @param {number} angle - Initial orbital angle
   * @param {number} orbitRadius - Distance from centrifuge center
   * @param {number} centerX
   * @param {number} centerY
   */
  constructor(config, angle, orbitRadius, centerX, centerY) {
    this.type = config.type;
    this.color = config.color;
    this.shape = config.shape;
    this.density = config.density;
    this.radius = config.radius;

    this.centerX = centerX;
    this.centerY = centerY;
    this.angle = angle;
    this.orbitRadius = orbitRadius;
    this.angularVelocity = (0.4 + 0.5 / this.density) * (Math.random() > 0.5 ? 1 : 0.85);
    this.selfRotation = Math.random() * Math.PI * 2;
    this.selfSpin = (Math.random() - 0.5) * 2.2;

    this.spawnScale = 0;
    this.x = centerX + Math.cos(angle) * orbitRadius;
    this.y = centerY + Math.sin(angle) * orbitRadius;
  }

  setCenter(cx, cy) {
    this.centerX = cx;
    this.centerY = cy;
  }

  update(dt, maxOrbitRadius) {
    if (this.spawnScale < 1) {
      this.spawnScale = Math.min(1, this.spawnScale + dt * 3.5);
    }

    this.angle += this.angularVelocity * dt;
    this.selfRotation += this.selfSpin * dt;

    // Subtle centrifugal drift outward proportional to density
    const targetOrbit = Math.min(
      maxOrbitRadius - this.radius - 6,
      Math.max(48, this.orbitRadius + (this.density - 2) * 3 * dt)
    );
    this.orbitRadius = targetOrbit;

    this.x = this.centerX + Math.cos(this.angle) * this.orbitRadius;
    this.y = this.centerY + Math.sin(this.angle) * this.orbitRadius;
  }

  render(ctx) {
    const s = this.radius * this.spawnScale;
    if (s <= 0.5) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.selfRotation);

    ctx.fillStyle = this.color;
    ctx.strokeStyle = "#fef3c7";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    const sides =
      this.shape === "triangle"
        ? 3
        : this.shape === "diamond"
        ? 4
        : this.shape === "hex"
        ? 6
        : 8;

    for (let i = 0; i < sides; i++) {
      const a = (i * Math.PI * 2) / sides;
      const px = Math.cos(a) * s;
      const py = Math.sin(a) * s;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
