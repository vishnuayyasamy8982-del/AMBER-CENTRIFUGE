/**
 * Progressive level definitions for AMBER CENTRIFUGE (G1288).
 * Minimum 5 playable levels with increasing difficulty.
 */
export const LEVELS = [
  {
    id: 1,
    name: "SECTOR 01: IGNITION",
    difficulty: "NOVICE",
    spinSpeed: 0.65,
    unlocked: true,
  },
  {
    id: 2,
    name: "SECTOR 02: RESONANCE",
    difficulty: "STANDARD",
    spinSpeed: 1.05,
    unlocked: false,
  },
  {
    id: 3,
    name: "SECTOR 03: TORQUE",
    difficulty: "ELEVATED",
    spinSpeed: 1.5,
    unlocked: false,
  },
  {
    id: 4,
    name: "SECTOR 04: OVERDRIVE",
    difficulty: "HARD",
    spinSpeed: 2.05,
    unlocked: false,
  },
  {
    id: 5,
    name: "SECTOR 05: SINGULARITY",
    difficulty: "EXTREME",
    spinSpeed: 2.75,
    unlocked: false,
  },
];

const STORAGE_KEY = "amber_centrifuge_unlocked_level";

export function getUnlockedLevelId() {
  try {
    const saved = parseInt(localStorage.getItem(STORAGE_KEY) || "1", 10);
    return Number.isFinite(saved) && saved >= 1 ? saved : 1;
  } catch {
    return 1;
  }
}

export function isLevelUnlocked(levelId) {
  return levelId <= getUnlockedLevelId();
}
