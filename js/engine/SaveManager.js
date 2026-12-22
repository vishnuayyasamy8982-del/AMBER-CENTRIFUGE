const SAVE_KEY = "amber_centrifuge_save_v1";

const DEFAULT_SAVE = {
  unlockedLevel: 1,
  completedLevels: [],
  highScores: {},
  stars: {},
  achievements: [],
};

/**
 * Centralized Save/Load manager using localStorage.
 */
export class SaveManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return { ...DEFAULT_SAVE, completedLevels: [], highScores: {}, stars: {}, achievements: [] };
      return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SAVE, completedLevels: [], highScores: {}, stars: {}, achievements: [] };
    }
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // ignore storage errors
    }
  }

  hasProgress() {
    const unlocked = parseInt(localStorage.getItem("amber_centrifuge_unlocked_level") || "1", 10);
    return unlocked > 1 || this.data.completedLevels.length > 0;
  }

  getContinueLevel() {
    const unlocked = parseInt(localStorage.getItem("amber_centrifuge_unlocked_level") || "1", 10);
    return Math.max(1, Math.min(5, Number.isFinite(unlocked) ? unlocked : 1));
  }

  resetAll() {
    this.data = { ...DEFAULT_SAVE, completedLevels: [], highScores: {}, stars: {}, achievements: [] };
    try {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem("amber_centrifuge_unlocked_level");
      for (let i = 1; i <= 5; i++) {
        localStorage.removeItem(`amber_centrifuge_hs_${i}`);
        localStorage.removeItem(`amber_centrifuge_stars_${i}`);
      }
    } catch {
      // ignore storage errors
    }
    this.save();
  }
}
