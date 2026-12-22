const ACH_KEY = "amber_centrifuge_achievements_v1";

export const ACHIEVEMENTS = [
  { id: "FIRST_ORE", title: "FIRST EXTRACTION", desc: "Collect your first ore." },
  { id: "ORE_MASTER", title: "ORE MASTER", desc: "Collect 25 ores total." },
  { id: "COMBO_5", title: "CHAIN REACTION", desc: "Reach a 5x ore combo." },
  { id: "SCORE_1000", title: "AMBER TYCOON", desc: "Score 1,000 points in a level." },
  { id: "SCORE_3000", title: "CENTRIFUGE LEGEND", desc: "Score 3,000 points in a level." },
  { id: "SECTOR_1_CLEAR", title: "IGNITION COMPLETE", desc: "Complete Sector 01." },
  { id: "UNTOUCHED", title: "RESIN DODGER", desc: "Complete a level with 100% HP." },
  { id: "ALL_SECTORS_CLEAR", title: "SINGULARITY MASTER", desc: "Complete Sector 05." },
];

/**
 * Manages achievement unlocking, persistence, and popup notifications.
 */
export class AchievementManager {
  constructor() {
    this.unlocked = this.load();
    this.totalOresCollected = 0;
    this.popupQueue = [];
    this.activePopup = null;
    this.popupTimer = 0;
  }

  load() {
    try {
      const raw = localStorage.getItem(ACH_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  save() {
    try {
      localStorage.setItem(ACH_KEY, JSON.stringify(this.unlocked));
    } catch {
      // ignore
    }
  }

  isUnlocked(id) {
    return this.unlocked.includes(id);
  }

  unlock(id) {
    if (this.isUnlocked(id)) return false;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return false;
    this.unlocked.push(id);
    this.save();
    this.popupQueue.push(def);
    return true;
  }

  onOreCollected(score, combo) {
    this.totalOresCollected += 1;
    this.unlock("FIRST_ORE");
    if (this.totalOresCollected >= 25) this.unlock("ORE_MASTER");
    if (combo >= 5) this.unlock("COMBO_5");
    if (score >= 1000) this.unlock("SCORE_1000");
    if (score >= 3000) this.unlock("SCORE_3000");
  }

  onLevelComplete(levelId, health, maxHealth) {
    if (levelId === 1) this.unlock("SECTOR_1_CLEAR");
    if (levelId === 5) this.unlock("ALL_SECTORS_CLEAR");
    if (health >= maxHealth) this.unlock("UNTOUCHED");
  }

  update(dt) {
    if (this.popupTimer > 0) {
      this.popupTimer = Math.max(0, this.popupTimer - dt);
      if (this.popupTimer === 0) this.activePopup = null;
    }
    if (!this.activePopup && this.popupQueue.length > 0) {
      this.activePopup = this.popupQueue.shift();
      this.popupTimer = 2.6;
    }
  }
}
