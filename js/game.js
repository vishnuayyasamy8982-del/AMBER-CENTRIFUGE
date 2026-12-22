/**
 * AMBER CENTRIFUGE (G1288)
 * Phase 01 - Core Canvas & Game Loop Initialization
 */

(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const STATE = {
    width: 0,
    height: 0,
    dpr: 1,
    lastTime: 0,
    elapsed: 0,
    rotation: 0,
  };

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    STATE.dpr = Math.min(window.devicePixelRatio || 1, 2);
    STATE.width = Math.max(1, Math.floor(rect.width));
    STATE.height = Math.max(1, Math.floor(rect.height));

    canvas.width = Math.floor(STATE.width * STATE.dpr);
    canvas.height = Math.floor(STATE.height * STATE.dpr);
    ctx.setTransform(STATE.dpr, 0, 0, STATE.dpr, 0, 0);
  }

  function update(dt) {
    STATE.elapsed += dt;
    STATE.rotation += dt * 0.65;
  }

  function drawCentrifuge(cx, cy, radius) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer ring
    ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating segmented ring
    ctx.save();
    ctx.rotate(STATE.rotation);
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
    ctx.rotate(-STATE.rotation * 1.4);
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

  function render() {
    const { width, height } = STATE;
    ctx.clearRect(0, 0, width, height);

    // Subtle background
    ctx.fillStyle = "#120e0a";
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.24;

    drawCentrifuge(cx, cy, radius);

    // Title & Phase 01 readout
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef3c7";
    ctx.font = "600 22px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("AMBER CENTRIFUGE (G1288)", cx, cy + radius + 48);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "500 13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("PHASE 01 — CORE CANVAS INITIALIZED", cx, cy + radius + 72);
  }

  function loop(timestamp) {
    if (!STATE.lastTime) STATE.lastTime = timestamp;
    const dt = Math.min((timestamp - STATE.lastTime) / 1000, 0.1);
    STATE.lastTime = timestamp;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  requestAnimationFrame(loop);
})();
