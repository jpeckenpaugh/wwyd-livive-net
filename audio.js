// Synthesized Web Audio sound effects for After School: Blanket Fort HQ
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, endFreq, duration, type = 'sine', gain = 0.14, delay = 0) {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  pickup() {
    this._tone(340, 560, 0.12, 'triangle', 0.14);
  }

  poof() {
    // Cozy cushion / blanket snap
    this._tone(180, 95, 0.16, 'sine', 0.18);
    this._tone(420, 660, 0.14, 'triangle', 0.1, 0.05);
  }

  sparkle() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._tone(f, f * 1.03, 0.18, 'triangle', 0.11, i * 0.055);
    });
  }

  tidy() {
    this._tone(440, 620, 0.1, 'sine', 0.12);
    this._tone(620, 880, 0.12, 'sine', 0.11, 0.07);
  }

  crunch() {
    this._tone(240, 120, 0.06, 'sawtooth', 0.08);
    this._tone(300, 140, 0.07, 'square', 0.07, 0.06);
    this._tone(520, 780, 0.14, 'triangle', 0.1, 0.12);
  }

  purr() {
    this._tone(110, 130, 0.18, 'sine', 0.1);
    this._tone(130, 105, 0.22, 'sine', 0.09, 0.16);
    this._tone(620, 740, 0.12, 'triangle', 0.06, 0.08);
  }

  knock() {
    this._tone(160, 90, 0.09, 'triangle', 0.22, 0);
    this._tone(165, 92, 0.09, 'triangle', 0.22, 0.14);
    this._tone(155, 88, 0.1, 'triangle', 0.2, 0.28);
  }

  correct() {
    this._tone(523.25, 523.25, 0.1, 'triangle', 0.13, 0);
    this._tone(659.25, 659.25, 0.1, 'triangle', 0.13, 0.09);
    this._tone(783.99, 783.99, 0.2, 'triangle', 0.14, 0.18);
  }

  oops() {
    this._tone(280, 210, 0.16, 'sawtooth', 0.08, 0);
    this._tone(210, 170, 0.2, 'sawtooth', 0.07, 0.12);
  }

  bell() {
    this._tone(880, 875, 0.45, 'sine', 0.14, 0);
    this._tone(1318.5, 1310, 0.4, 'sine', 0.09, 0.02);
    this._tone(880, 875, 0.55, 'sine', 0.14, 0.35);
  }

  step() {
    this._tone(140 + Math.random() * 35, 95, 0.04, 'sine', 0.045);
  }

  bubble() {
    const f = 480 + Math.random() * 320;
    this._tone(f, f * 1.45, 0.09, 'sine', 0.11);
  }

  splash() {
    this._tone(260, 140, 0.16, 'triangle', 0.13);
    this._tone(520, 740, 0.12, 'sine', 0.09, 0.05);
    this._tone(680, 960, 0.1, 'sine', 0.08, 0.11);
  }

  brush() {
    this._tone(640, 820, 0.07, 'triangle', 0.09);
    this._tone(820, 640, 0.07, 'triangle', 0.08, 0.07);
  }

  flush() {
    this._tone(420, 210, 0.25, 'sine', 0.1);
    this._tone(540, 760, 0.16, 'triangle', 0.09, 0.22);
  }

  lamp() {
    this._tone(392, 587.33, 0.14, 'sine', 0.11);
    this._tone(783.99, 1046.5, 0.22, 'triangle', 0.08, 0.08);
  }
}

export const sfx = new SoundFX();
