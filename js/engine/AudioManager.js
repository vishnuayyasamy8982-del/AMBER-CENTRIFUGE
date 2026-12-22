/**
 * Web Audio API manager for AMBER CENTRIFUGE (G1288).
 * Supports separate Music and SFX channels, volume controls, and
 * procedural sound effects for all gameplay events.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;

    this.isMuted = false; // Music mute
    this.isSfxMuted = false; // SFX mute
    this.musicVolume = 0.4;
    this.sfxVolume = 0.6;
    this.volume = 0.4; // Legacy alias

    this.isPlayingMusic = false;
    this.musicMode = "MENU"; // "MENU" | "PLAYING"
    this._oscillators = [];
    this._lfo = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this._applyVolumes();
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }

    if (!this.isPlayingMusic) {
      this.startBackgroundMusic();
    }
  }

  setMusicMode(mode) {
    this.musicMode = mode;
    if (!this.ctx || !this._lfo) return;
    const rate = mode === "PLAYING" ? 0.45 : 0.18;
    this._lfo.frequency.setTargetAtTime(rate, this.ctx.currentTime, 0.2);
  }

  startBackgroundMusic() {
    if (!this.ctx || this.isPlayingMusic) return;
    this.isPlayingMusic = true;

    const now = this.ctx.currentTime;
    const freqs = [55, 82.41, 110, 164.81];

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

    this._lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    this._lfo.frequency.setValueAtTime(this.musicMode === "PLAYING" ? 0.45 : 0.18, now);
    lfoGain.gain.setValueAtTime(0.12, now);
    this._lfo.connect(lfoGain);
    lfoGain.connect(this.musicGain.gain);
    this._lfo.start(now);
  }

  _playTone(freqStart, freqEnd, duration, type = "sine", gainPeak = 0.14) {
    if (!this.ctx || this.isSfxMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playClick() {
    this._playTone(520, 260, 0.08, "sine", 0.12);
  }

  playDrumRotate() {
    this._playTone(240, 360, 0.11, "triangle", 0.14);
  }

  playCollect() {
    this._playTone(523.25, 783.99, 0.14, "sine", 0.16);
  }

  playDeflect() {
    this._playTone(220, 140, 0.1, "sawtooth", 0.08);
  }

  playResinHit() {
    this._playTone(160, 70, 0.22, "sawtooth", 0.16);
  }

  playLevelComplete() {
    this._playTone(440, 880, 0.25, "triangle", 0.18);
  }

  playGameOver() {
    this._playTone(260, 65, 0.4, "sawtooth", 0.18);
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this._applyVolumes();
    return this.isMuted;
  }

  toggleSfxMute() {
    this.isSfxMuted = !this.isSfxMuted;
    this._applyVolumes();
    return this.isSfxMuted;
  }

  setVolume(value) {
    this.setMusicVolume(value);
  }

  setMusicVolume(value) {
    this.musicVolume = Math.max(0, Math.min(1, value));
    this.volume = this.musicVolume;
    this._applyVolumes();
  }

  setSfxVolume(value) {
    this.sfxVolume = Math.max(0, Math.min(1, value));
    this._applyVolumes();
  }

  _applyVolumes() {
    if (!this.ctx) return;
    if (this.musicGain) {
      const mTarget = this.isMuted ? 0 : this.musicVolume;
      this.musicGain.gain.setTargetAtTime(mTarget, this.ctx.currentTime, 0.03);
    }
    if (this.sfxGain) {
      const sTarget = this.isSfxMuted ? 0 : this.sfxVolume;
      this.sfxGain.gain.setTargetAtTime(sTarget, this.ctx.currentTime, 0.03);
    }
  }
}
