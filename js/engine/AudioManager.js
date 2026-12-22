/**
 * Web Audio API manager for background music and UI sound effects.
 * Automatically unlocks audio on the first user interaction.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.isMuted = false;
    this.volume = 0.4;
    this.isPlayingMusic = false;
    this._oscillators = [];
    this._lfo = null;
  }

  /**
   * Initialize or resume the AudioContext on user gesture.
   */
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this._applyVolume();
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    if (!this.isPlayingMusic) {
      this.startBackgroundMusic();
    }
  }

  /**
   * Start procedural ambient amber-themed background music.
   */
  startBackgroundMusic() {
    if (!this.ctx || this.isPlayingMusic) return;
    this.isPlayingMusic = true;

    const now = this.ctx.currentTime;
    const freqs = [55, 82.41, 110, 164.81]; // A1, E2, A2, E3 warm drone

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.06 / (idx + 1), now);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      this._oscillators.push(osc);
    });

    // Subtle LFO pulse on musicGain
    this._lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    this._lfo.frequency.setValueAtTime(0.18, now);
    lfoGain.gain.setValueAtTime(0.12, now);
    this._lfo.connect(lfoGain);
    lfoGain.connect(this.musicGain.gain);
    this._lfo.start(now);
  }

  /**
   * Play a short UI click/confirm tone.
   */
  playClick() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.08);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this._applyVolume();
    return this.isMuted;
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, value));
    this._applyVolume();
  }

  _applyVolume() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.isMuted ? 0 : this.volume;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
  }
}
