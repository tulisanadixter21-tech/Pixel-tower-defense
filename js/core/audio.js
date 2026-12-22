class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  playTone(freq, duration = 0.08, type = 'square', gainVal = 0.06, slideTo = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio scheduling errors in restricted contexts
    }
  }

  click() {
    this.playTone(520, 0.045, 'square', 0.04, 680);
  }

  place() {
    this.playTone(260, 0.09, 'triangle', 0.08, 520);
  }

  attack(kind = 'slash') {
    if (kind === 'beam' || kind === 'magic') {
      this.playTone(620, 0.08, 'sawtooth', 0.025, 220);
    } else if (kind === 'lightning') {
      this.playTone(920, 0.06, 'square', 0.025, 300);
    } else {
      this.playTone(340, 0.05, 'triangle', 0.025, 140);
    }
  }

  ability() {
    this.playTone(440, 0.14, 'sawtooth', 0.06, 880);
    setTimeout(() => this.playTone(660, 0.18, 'triangle', 0.06, 1120), 65);
  }

  upgrade() {
    this.playTone(440, 0.07, 'square', 0.05);
    setTimeout(() => this.playTone(587, 0.09, 'square', 0.05), 55);
    setTimeout(() => this.playTone(784, 0.12, 'square', 0.05), 115);
  }

  summon(rarity) {
    const base = rarity === 'God' || rarity === 'Secret' ? 523 : rarity === 'Mythic' || rarity === 'Legendary' ? 440 : 330;
    this.playTone(base, 0.11, 'triangle', 0.07);
    setTimeout(() => this.playTone(base * 1.25, 0.12, 'triangle', 0.07), 90);
    setTimeout(() => this.playTone(base * 1.5, 0.22, 'square', 0.06), 180);
  }

  evolve() {
    const notes = [392, 494, 587, 784, 988];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.14, 'square', 0.06), i * 80);
    });
  }

  waveStart() {
    this.playTone(220, 0.18, 'sawtooth', 0.05, 330);
  }

  victory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => setTimeout(() => this.playTone(n, 0.18, 'triangle', 0.07), i * 100));
  }

  defeat() {
    const notes = [330, 294, 247, 196];
    notes.forEach((n, i) => setTimeout(() => this.playTone(n, 0.2, 'sawtooth', 0.06), i * 120));
  }
}

export const audio = new RetroAudio();
