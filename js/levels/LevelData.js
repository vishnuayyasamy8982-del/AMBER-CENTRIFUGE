/**
 * Progressive level definitions for AMBER CENTRIFUGE (G1288).
 * Minimum 5 playable levels with increasing difficulty and distinct cavern themes.
 */
export const DIFFICULTIES = {
  EASY: { id: "EASY", label: "EASY", oreSpeed: 0.8, resinSpeed: 0.8, resinRate: 1.25, targetRatio: 0.5 },
  MEDIUM: { id: "MEDIUM", label: "MEDIUM", oreSpeed: 1.0, resinSpeed: 1.0, resinRate: 1.0, targetRatio: 0.6 },
  HARD: { id: "HARD", label: "HARD", oreSpeed: 1.3, resinSpeed: 1.25, resinRate: 0.8, targetRatio: 0.75 },
  EXPERT: { id: "EXPERT", label: "EXPERT", oreSpeed: 1.65, resinSpeed: 1.5, resinRate: 0.65, targetRatio: 0.85 },
};

const DIFF_KEY = "amber_centrifuge_difficulty";

export function getSelectedDifficulty() {
  try {
    const saved = localStorage.getItem(DIFF_KEY) || "MEDIUM";
    return DIFFICULTIES[saved] ? saved : "MEDIUM";
  } catch {
    return "MEDIUM";
  }
}

export function setSelectedDifficulty(diffId) {
  try {
    if (DIFFICULTIES[diffId]) localStorage.setItem(DIFF_KEY, diffId);
  } catch {
    // ignore
  }
}

export const LEVELS = [
  {
    id: 1,
    name: "SECTOR 01: IGNITION",
    difficulty: "NOVICE",
    spinSpeed: 0.65,
    targetScore: 500,
    unlocked: true,
    theme: {
      bgTop: "#140d07",
      bgBottom: "#090604",
      rockFar: "#1e140c",
      rockMid: "#291a0e",
      rockNear: "#120b06",
      crystalColor: "#f59e0b",
      glowColor: "rgba(245, 158, 11, 0.22)",
      crystalCount: 8,
      pillarCount: 4,
      particleCount: 28,
    },
  },
  {
    id: 2,
    name: "SECTOR 02: RESONANCE",
    difficulty: "STANDARD",
    spinSpeed: 1.05,
    targetScore: 1000,
    unlocked: false,
    theme: {
      bgTop: "#1a1008",
      bgBottom: "#0a0704",
      rockFar: "#26180d",
      rockMid: "#362111",
      rockNear: "#160d06",
      crystalColor: "#fbbf24",
      glowColor: "rgba(251, 191, 36, 0.26)",
      crystalCount: 12,
      pillarCount: 6,
      particleCount: 40,
    },
  },
  {
    id: 3,
    name: "SECTOR 03: TORQUE",
    difficulty: "ELEVATED",
    spinSpeed: 1.5,
    targetScore: 1800,
    unlocked: false,
    theme: {
      bgTop: "#1f1108",
      bgBottom: "#0c0603",
      rockFar: "#2e190c",
      rockMid: "#42220f",
      rockNear: "#1a0c05",
      crystalColor: "#fb923c",
      glowColor: "rgba(251, 146, 60, 0.3)",
      crystalCount: 16,
      pillarCount: 8,
      particleCount: 55,
    },
  },
  {
    id: 4,
    name: "SECTOR 04: OVERDRIVE",
    difficulty: "HARD",
    spinSpeed: 2.05,
    targetScore: 2800,
    unlocked: false,
    theme: {
      bgTop: "#241007",
      bgBottom: "#0d0503",
      rockFar: "#36180b",
      rockMid: "#4d210e",
      rockNear: "#1c0a04",
      crystalColor: "#f97316",
      glowColor: "rgba(249, 115, 22, 0.34)",
      crystalCount: 20,
      pillarCount: 10,
      particleCount: 70,
    },
  },
  {
    id: 5,
    name: "SECTOR 05: SINGULARITY",
    difficulty: "EXTREME",
    spinSpeed: 2.75,
    targetScore: 4000,
    unlocked: false,
    theme: {
      bgTop: "#2a1208",
      bgBottom: "#0e0502",
      rockFar: "#3d1a0c",
      rockMid: "#572410",
      rockNear: "#210b04",
      crystalColor: "#fde047",
      glowColor: "rgba(253, 224, 71, 0.38)",
      crystalCount: 24,
      pillarCount: 12,
      particleCount: 90,
    },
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

export function getHighScore(levelId) {
  try {
    return parseInt(localStorage.getItem(`amber_centrifuge_hs_${levelId}`) || "0", 10) || 0;
  } catch {
    return 0;
  }
}

export function saveHighScore(levelId, score) {
  try {
    const prev = getHighScore(levelId);
    if (score > prev) {
      localStorage.setItem(`amber_centrifuge_hs_${levelId}`, String(score));
      return score;
    }
    return prev;
  } catch {
    return score;
  }
}

export function unlockNextLevel(currentLevelId) {
  try {
    const currentUnlocked = getUnlockedLevelId();
    const next = Math.min(LEVELS.length, currentLevelId + 1);
    if (next > currentUnlocked) {
      localStorage.setItem(STORAGE_KEY, String(next));
    }
  } catch {
    // ignore storage errors
  }
}

export function getLevelStars(levelId) {
  try {
    return parseInt(localStorage.getItem(`amber_centrifuge_stars_${levelId}`) || "0", 10) || 0;
  } catch {
    return 0;
  }
}

export function saveLevelStars(levelId, stars) {
  try {
    const prev = getLevelStars(levelId);
    if (stars > prev) {
      localStorage.setItem(`amber_centrifuge_stars_${levelId}`, String(stars));
      return stars;
    }
    return prev;
  } catch {
    return stars;
  }
}
