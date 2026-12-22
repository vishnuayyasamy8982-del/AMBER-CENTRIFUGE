/**
 * Outer Ore Collector Ring entity.
 * Accepts specific ore types, rejects mismatched ores, and renders
 * collection/rejection visual effects.
 */
export class CollectorRing {
  /**
   * @param {object} config
   * @param {string} config.id
   * @param {string} config.label
   * @param {string[]} config.acceptedTypes
   * @param {number} config.startAngle
   * @param {number} config.endAngle
   * @param {string} config.color
   * @param {number} cx
   * @param {number} cy
   * @param {number} radius
   */
  constructor(config, cx, cy, radius) {
    this.id = config.id;
    this.label = config.label;
    this.acceptedTypes = config.acceptedTypes;
    this.startAngle = config.startAngle;
    this.endAngle = config.endAngle;
    this.color = config.color;

    this.cx = cx;
    this.cy = cy;
    this.radius = radius;

    this.flash = 0;
    this.rejectFlash = 0;
    this.collected = 0;
  }

  setBounds(cx, cy, radius) {
    this.cx = cx;
    this.cy = cy;
    this.radius = radius;
  }

  accepts(oreType) {
    return this.acceptedTypes.includes(oreType);
  }

  triggerCollect() {
    this.collected += 1;
    this.flash = 1;
  }

  triggerReject() {
    this.rejectFlash = 1;
  }

  update(dt) {
    this.flash = Math.max(0, this.flash - dt * 3);
    this.rejectFlash = Math.max(0, this.rejectFlash - dt * 3);
  }

  render(ctx) {
    const { cx, cy, radius, startAngle, endAngle, color, flash, rejectFlash } = this;
    ctx.save();
    ctx.strokeStyle =
      rejectFlash > 0.1
        ? "#ef4444"
        : flash > 0.1
        ? "#fef3c7"
        : color;
    ctx.lineWidth = 8 + flash * 6 + rejectFlash * 4;
    ctx.globalAlpha = 0.7 + flash * 0.3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.stroke();
    ctx.restore();
  }
}
