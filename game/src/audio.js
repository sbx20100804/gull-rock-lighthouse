// SoundEngine — every sound in the game is synthesized live with WebAudio.
// No audio files, no network: wind, gulls, footsteps, chimes and a music-box loop.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.windNodes = null;
    this.musicStep = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
    if (muted) this.stopWind();
    else this.startWind();
  }

  tone(freq, dur, type = 'sine', vol = 0.2, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, 0.07, 'triangle', 0.12); }
  blip() { this.tone(880, 0.09, 'sine', 0.14); this.tone(1320, 0.12, 'sine', 0.08, 0.05); }
  pickup() {
    this.tone(523, 0.12, 'sine', 0.16);
    this.tone(784, 0.16, 'sine', 0.16, 0.08);
    this.tone(1047, 0.22, 'sine', 0.12, 0.16);
  }
  denied() { this.tone(196, 0.18, 'square', 0.07); this.tone(147, 0.24, 'square', 0.07, 0.1); }
  doorCreak() {
    this.tone(120, 0.7, 'sawtooth', 0.05, 0, 220);
    this.tone(90, 0.7, 'triangle', 0.08, 0.05, 160);
  }
  step() { this.tone(140 + Math.random() * 40, 0.06, 'triangle', 0.05); }
  gullCry() {
    this.tone(1500, 0.28, 'sawtooth', 0.05, 0, 900);
    this.tone(1700, 0.22, 'sawtooth', 0.04, 0.3, 1100);
  }
  matchStrike() {
    if (!this.ctx || this.muted) return;
    const dur = 0.35;
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 2500;
    const g = this.ctx.createGain();
    g.gain.value = 0.25;
    src.connect(f).connect(g).connect(this.master);
    src.start();
    this.tone(220, 0.5, 'sine', 0.06, 0.05, 110);
  }
  fanfare() {
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((n, i) => this.tone(n, 0.35, 'triangle', 0.16, i * 0.13));
  }
  sadTone() {
    [392, 330, 262, 196].forEach((n, i) => this.tone(n, 0.5, 'sine', 0.12, i * 0.28));
  }

  startWind() {
    if (!this.ctx || this.muted || this.windNodes) return;
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 420; f.Q.value = 0.6;
    const g = this.ctx.createGain();
    g.gain.value = 0.05;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain).connect(g.gain);
    src.connect(f).connect(g).connect(this.master);
    src.start(); lfo.start();
    this.windNodes = { src, lfo, g };
  }

  stopWind() {
    if (!this.windNodes) return;
    try { this.windNodes.src.stop(); this.windNodes.lfo.stop(); } catch { /* already stopped */ }
    this.windNodes = null;
  }

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    // Gentle music-box arpeggio in A minor, one soft note per beat.
    const melody = [440, 523, 659, 523, 587, 659, 784, 659, 440, 523, 659, 880, 784, 659, 587, 523];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const n = melody[this.musicStep % melody.length];
      this.tone(n, 0.9, 'sine', 0.045);
      this.tone(n / 2, 1.1, 'sine', 0.03);
      this.musicStep++;
    }, 520);
  }
}
