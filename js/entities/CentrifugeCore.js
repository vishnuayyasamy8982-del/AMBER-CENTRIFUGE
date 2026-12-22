/**
 * Detailed circular industrial centrifuge mechanism for AMBER CENTRIFUGE (G1288).
 * Features outer ore collector rings, mechanical connecting structures,
 * two interactive density drum nodes, and glowing amber energy effects.
 */
export class CentrifugeCore {
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} radius
   * @param {string} [accentColor="#f59e0b"]
   */
  constructor(x, y, radius, accentColor = "#f59e0b") {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.accentColor = accentColor;

    this.rotation = 0;
    this.drumSpin = 0;
    this.spinSpeed = 0.65;
    this.time = 0;

    this.drums = [
      {
        id: "A",
        label: "DENSITY-A",
        hover: 0,
        pulse: 0,
        active: false,
        _isHovered: false,
        angle: 0,
        targetAngle: 0,
        isRotating: false,
        activations: 0,
      },
      {
        id: "B",
        label: "DENSITY-B",
        hover: 0,
        pulse: 0,
        active: false,
        _isHovered: false,
        angle: 0,
        targetAngle: 0,
        isRotating: false,
        activations: 0,
      },
    ];
    this.ripples = [];
  }

  isAnyDrumHovered() {
    return this.drums.some((d) => d._isHovered);
  }

  /**
   * Rotate a density drum by 90 degrees in the given direction (1 = CW, -1 = CCW).
   * Prevents conflicting inputs while the drum is mid-rotation.
   */
  rotateDrum(id, direction = 1) {
    const positions = this.getDrumPositions();
    const match = positions.find((p) => p.drum.id === id);
    if (!match || match.drum.isRotating) return false;

    const dir = direction >= 0 ? 1 : -1;
    match.drum.targetAngle += dir * (Math.PI / 2);
    match.drum.isRotating = true;
    match.drum.active = !match.drum.active;
    match.drum.pulse = 1;
    match.drum.activations += 1;

    this.ripples.push({
      x: match.x,
      y: match.y,
      r: match.r,
      maxR: match.r * 2.4,
      alpha: 0.9,
      color: this.accentColor,
    });
    return true;
  }

  activateDrum(id, direction = 1) {
    return this.rotateDrum(id, direction);
  }

  setBounds(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
  }

  /**
   * Compute current world positions of both density drum nodes.
   */
  getDrumPositions() {
    const armDist = this.radius * 0.56;
    const drumRadius = this.radius * 0.2;
    return [
      {
        drum: this.drums[0],
        x: this.x + Math.cos(this.rotation) * armDist,
        y: this.y + Math.sin(this.rotation) * armDist,
        r: drumRadius,
      },
      {
        drum: this.drums[1],
        x: this.x + Math.cos(this.rotation + Math.PI) * armDist,
        y: this.y + Math.sin(this.rotation + Math.PI) * armDist,
        r: drumRadius,
      },
    ];
  }

  onPointerMove(x, y) {
    const positions = this.getDrumPositions();
    for (const pos of positions) {
      const dx = x - pos.x;
      const dy = y - pos.y;
      pos.drum._isHovered = dx * dx + dy * dy <= pos.r * pos.r;
    }
  }

  onPointerDown(x, y) {
    const positions = this.getDrumPositions();
    for (const pos of positions) {
      const dx = x - pos.x;
      const dy = y - pos.y;
      if (dx * dx + dy * dy <= pos.r * pos.r) {
        this.activateDrum(pos.drum.id);
        return pos.drum.id;
      }
    }
    return null;
  }

  update(dt) {
    this.time += dt;
    this.rotation += dt * this.spinSpeed;
    this.drumSpin -= dt * (this.spinSpeed * 1.8);

    for (const d of this.drums) {
      const targetHover = d._isHovered ? 1 : 0;
      d.hover += (targetHover - d.hover) * Math.min(1, dt * 12);
      d.pulse = Math.max(0, d.pulse - dt * 2.5);

      if (d.isRotating) {
        const diff = d.targetAngle - d.angle;
        if (Math.abs(diff) < 0.01) {
          d.angle = d.targetAngle;
          d.isRotating = false;
        } else {
          d.angle += diff * Math.min(1, dt * 14);
        }
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += dt * 140;
      rp.alpha -= dt * 2.4;
      if (rp.alpha <= 0) {
        this.ripples.splice(i, 1);
      }
    }
  }

  render(ctx) {
    const { x, y, radius, rotation, accentColor } = this;

    ctx.save();
    ctx.translate(x, y);

    // 1. Outer ore collector ring (industrial segmented bays)
    ctx.strokeStyle = "rgba(120, 113, 108, 0.45)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(-rotation * 0.35);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const start = (i * Math.PI) / 4 + 0.08;
      const end = start + Math.PI / 4 - 0.16;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.94, start, end);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Mechanical connecting structure (rotor arm + energy conduits)
    const armDist = radius * 0.56;
    ctx.save();
    ctx.rotate(rotation);

    // Structural steel beam
    ctx.strokeStyle = "#44403c";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(-armDist, 0);
    ctx.lineTo(armDist, 0);
    ctx.stroke();

    // Glowing amber energy conduit
    const pulseAlpha = 0.55 + 0.35 * Math.sin(this.time * 4);
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = pulseAlpha;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-armDist, 0);
    ctx.lineTo(armDist, 0);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Cross-struts
    ctx.strokeStyle = "rgba(168, 162, 158, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 3. Central hub & amber core glow
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, radius * 0.28);
    grad.addColorStop(0, "rgba(251, 191, 36, 0.95)");
    grad.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1c1917";
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // 4. Two connected interactive density drum nodes
    const positions = this.getDrumPositions();
    for (const pos of positions) {
      this._drawDensityDrum(ctx, pos);
    }

    // 5. Action feedback ripples
    for (const rp of this.ripples) {
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawDensityDrum(ctx, { drum, x, y, r }) {
    const scale = 1 + drum.hover * 0.1 + drum.pulse * 0.12;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Drum aura
    if (drum.active || drum.hover > 0.05) {
      ctx.fillStyle = drum.active
        ? "rgba(251, 191, 36, 0.28)"
        : "rgba(245, 158, 11, 0.18)";
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drum body
    ctx.fillStyle = "#1c1917";
    ctx.strokeStyle = drum.active ? "#fde047" : this.accentColor;
    ctx.lineWidth = drum.active ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner rotating turbine blades (driven by drum's own rotation + idle spin)
    ctx.save();
    ctx.rotate(this.drumSpin + drum.angle);
    ctx.strokeStyle = "rgba(254, 243, 199, 0.75)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      ctx.stroke();
    }
    ctx.restore();

    // Drum ID label
    ctx.fillStyle = "#fef3c7";
    ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(drum.id, 0, 1);

    ctx.restore();
  }
}
