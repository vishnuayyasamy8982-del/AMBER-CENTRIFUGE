/**
 * Underground Amber Cavern 2D Environment.
 * Pre-renders static layered cavern geometry, rocks, and crystals to an
 * offscreen canvas for smooth 60 FPS performance, while animating particles
 * and atmospheric lighting blooms each frame.
 */
export class AmberEnvironment {
  /**
   * @param {object} levelConfig
   * @param {number} [width=1280]
   * @param {number} [height=720]
   */
  constructor(levelConfig, width = 1280, height = 720) {
    this.width = width;
    this.height = height;
    this.theme = levelConfig.theme;
    this.seed = levelConfig.id * 137;
    this.time = 0;

    this.crystals = [];
    this.particles = Array.from({ length: this.theme.particleCount }, () =>
      this._createParticle(true)
    );

    this._cacheCanvas = document.createElement("canvas");
    this._cacheCanvas.width = this.width;
    this._cacheCanvas.height = this.height;
    this._buildStaticCavern();
  }

  _rand() {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  _createParticle(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + 10,
      r: 1.2 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 14,
      vy: 14 + Math.random() * 28,
      alpha: 0.2 + Math.random() * 0.5,
    };
  }

  _buildStaticCavern() {
    const ctx = this._cacheCanvas.getContext("2d");
    const { width: w, height: h, theme } = this;

    // 1. Deep cavern background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. Far-layer cavern silhouettes (stalactites & stalagmites)
    ctx.fillStyle = theme.rockFar;
    for (let i = 0; i < 18; i++) {
      const x = (i / 17) * w;
      const topH = 40 + this._rand() * 90;
      const botH = 40 + this._rand() * 90;
      this._drawSpike(ctx, x, 0, 70 + this._rand() * 50, topH, 1);
      this._drawSpike(ctx, x, h, 70 + this._rand() * 50, botH, -1);
    }

    // 3. Mid-layer rock pillars (kept outside central gameplay area)
    ctx.fillStyle = theme.rockMid;
    for (let i = 0; i < theme.pillarCount; i++) {
      const onLeft = i % 2 === 0;
      const x = onLeft
        ? 40 + this._rand() * 260
        : w - 40 - this._rand() * 260;
      const pw = 36 + this._rand() * 44;
      ctx.beginPath();
      ctx.moveTo(x - pw / 2, 0);
      ctx.lineTo(x + pw / 2, 0);
      ctx.lineTo(x + pw * 0.35, h);
      ctx.lineTo(x - pw * 0.35, h);
      ctx.closePath();
      ctx.fill();
    }

    // 4. Glowing amber crystals around perimeter
    for (let i = 0; i < theme.crystalCount; i++) {
      const angle = (i / theme.crystalCount) * Math.PI * 2 + this._rand() * 0.25;
      const distX = 390 + this._rand() * 210;
      const distY = 230 + this._rand() * 110;
      const cx = w / 2 + Math.cos(angle) * distX;
      const cy = h / 2 + Math.sin(angle) * distY;
      const size = 14 + this._rand() * 20;

      this.crystals.push({ x: cx, y: cy, size, phase: this._rand() * Math.PI * 2 });
      this._drawCrystalCluster(ctx, cx, cy, size, angle + Math.PI, theme.crystalColor);
    }

    // 5. Foreground framing rocks
    ctx.fillStyle = theme.rockNear;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(140, 0);
    ctx.lineTo(70, 110);
    ctx.lineTo(0, 180);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, 0);
    ctx.lineTo(w - 140, 0);
    ctx.lineTo(w - 70, 110);
    ctx.lineTo(w, 180);
    ctx.closePath();
    ctx.fill();

    // 6. Clear central gameplay arena subtle ring
    const arenaGrad = ctx.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 290);
    arenaGrad.addColorStop(0, theme.glowColor);
    arenaGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = arenaGrad;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 290, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawSpike(ctx, x, y, baseW, height, dir) {
    ctx.beginPath();
    ctx.moveTo(x - baseW / 2, y);
    ctx.lineTo(x + baseW / 2, y);
    ctx.lineTo(x + (this._rand() - 0.5) * 18, y + height * dir);
    ctx.closePath();
    ctx.fill();
  }

  _drawCrystalCluster(ctx, x, y, size, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.82;

    for (let j = -1; j <= 1; j++) {
      ctx.save();
      ctx.rotate(j * 0.28);
      const s = j === 0 ? size : size * 0.7;
      ctx.beginPath();
      ctx.moveTo(-s * 0.28, 0);
      ctx.lineTo(0, -s);
      ctx.lineTo(s * 0.28, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  update(dt) {
    this.time += dt;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y -= p.vy * dt;
      if (p.y < -12 || p.x < -12 || p.x > this.width + 12) {
        this.particles[i] = this._createParticle(false);
      }
    }
  }

  render(ctx) {
    // Blit pre-rendered static cavern
    ctx.drawImage(this._cacheCanvas, 0, 0);

    // Subtle pulsing crystal blooms
    ctx.save();
    for (const c of this.crystals) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.2 + c.phase);
      const r = c.size * (1.8 + pulse * 0.7);
      const grad = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, r);
      grad.addColorStop(0, this.theme.glowColor);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Animated environmental particles
    for (const p of this.particles) {
      ctx.fillStyle = `rgba(251, 191, 36, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
