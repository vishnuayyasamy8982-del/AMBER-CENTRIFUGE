const STORAGE_KEY = "amber_centrifuge_settings";

const DEFAULT_SETTINGS = {
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.4,
  sfxVolume: 0.6,
  quality: "HIGH", // "LOW" | "MEDIUM" | "HIGH"
};

/**
 * Manages persistent game settings via localStorage.
 */
export class SettingsManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // ignore storage errors
    }
  }

  applyToGame(game) {
    if (game.audio) {
      game.audio.isMuted = !this.data.musicEnabled;
      game.audio.isSfxMuted = !this.data.sfxEnabled;
      game.audio.setMusicVolume(this.data.musicVolume);
      game.audio.setSfxVolume(this.data.sfxVolume);
    }
    game.quality = this.data.quality;
    game.resize();
  }
}
