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
    this.state = "ORBIT"; // "ORBIT" | "SEPARATING" | "COLLECTED"
    this.targetX = 0;
    this.targetY = 0;
    this.alpha = 1;
    this.x = centerX + Math.cos(angle) * orbitRadius;
    this.y = centerY + Math.sin(angle) * orbitRadius;
  }

  startSeparation(tx, ty) {
    if (this.state !== "ORBIT") return;
    this.state = "SEPARATING";
    this.targetX = tx;
    this.targetY = ty;
  }

  deflect() {
    this.angularVelocity = -this.angularVelocity;
    this.angle += 0.25;
  }

  contaminate() {
    if (this.state !== "ORBIT") return false;
    this.state = "CONTAMINATED";
    this.color = "#451a03";
    return true;
  }

  setCenter(cx, cy) {
    this.centerX = cx;
    this.centerY = cy;
  }

  update(dt, maxOrbitRadius, conveyorDir = 1) {
    if (this.state === "COLLECTED") return;

    if (this.state === "SEPARATING") {
      this.x += (this.targetX - this.x) * Math.min(1, dt * 8);
      this.y += (this.targetY - this.y) * Math.min(1, dt * 8);
      this.alpha = Math.max(0, this.alpha - dt * 2.2);
      this.selfRotation += dt * 6;
      if (this.alpha <= 0.02) {
        this.state = "COLLECTED";
      }
      return;
    }

    if (this.spawnScale < 1) {
      this.spawnScale = Math.min(1, this.spawnScale + dt * 3.5);
    }

    this.angle += this.angularVelocity * conveyorDir * dt;
    this.selfRotation += this.selfSpin * conveyorDir * dt;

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
    if (this.state === "COLLECTED") return;
    const s = this.radius * this.spawnScale;
    if (s <= 0.5) return;

    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.selfRotation);

    ctx.fillStyle = this.color;
    ctx.strokeStyle = this.state === "CONTAMINATED" ? "#ef4444" : "#fef3c7";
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
