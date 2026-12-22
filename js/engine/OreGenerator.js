import { Ore } from "../entities/Ore.js";

/**
 * Reusable ore type definitions with distinct colors, shapes, and densities.
 */
export const ORE_TYPES = [
  { type: "PURE_AMBER", color: "#fbbf24", shape: "hex", density: 1.2, radius: 10 },
  { type: "QUARTZ", color: "#fef3c7", shape: "diamond", density: 1.8, radius: 9 },
  { type: "PYRITE", color: "#f59e0b", shape: "triangle", density: 2.5, radius: 11 },
  { type: "COPPER_SLAG", color: "#ea580c", shape: "octagon", density: 3.2, radius: 12 },
  { type: "OBSIDIAN", color: "#78350f", shape: "diamond", density: 4.0, radius: 13 },
];

/**
 * Create a single non-overlapping Ore inside the centrifuge bounds.
 * @param {number} levelId
 * @param {number} cx
 * @param {number} cy
 * @param {number} maxRadius
 * @param {Ore[]} existingOres
 * @returns {Ore}
 */
export function createOre(levelId, cx, cy, maxRadius, existingOres = []) {
  const unlockedTypes = Math.min(ORE_TYPES.length, 2 + Math.floor((levelId + 1) / 2));
  const config = ORE_TYPES[Math.floor(Math.random() * unlockedTypes)];

  let angle = Math.random() * Math.PI * 2;
  let orbitRadius = 56 + Math.random() * Math.max(20, maxRadius - 72);

  // Prevent overlapping with existing ores
  for (let attempt = 0; attempt < 12; attempt++) {
    const tx = cx + Math.cos(angle) * orbitRadius;
    const ty = cy + Math.sin(angle) * orbitRadius;
    const overlaps = existingOres.some((o) => {
      const dx = o.x - tx;
      const dy = o.y - ty;
      const minDist = o.radius + config.radius + 6;
      return dx * dx + dy * dy < minDist * minDist;
    });
    if (!overlaps) break;
    angle = Math.random() * Math.PI * 2;
    orbitRadius = 56 + Math.random() * Math.max(20, maxRadius - 72);
  }

  return new Ore(config, angle, orbitRadius, cx, cy);
}

/**
 * Generate a mixed batch of ores scaled by level difficulty.
 * @param {number} levelId
 * @param {number} cx
 * @param {number} cy
 * @param {number} maxRadius
 * @returns {Ore[]}
 */
export function generateOreBatch(levelId, cx, cy, maxRadius) {
  const count = 5 + levelId * 2;
  const ores = [];
  for (let i = 0; i < count; i++) {
    ores.push(createOre(levelId, cx, cy, maxRadius, ores));
  }
  return ores;
}
