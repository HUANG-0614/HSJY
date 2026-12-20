// 《幻兽纪元》网页版 —— Web Audio 合成音效（无需音频文件）
// 浏览器策略：首次用户交互后才能播放，故在点击时自动解锁。
const Sfx = {
  ctx: null,
  enabled: true,
  init() {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        const AC = (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) || null;
        if (!AC) return;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { this.ctx = null; }
  },
  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(t); osc.stop(t + dur + 0.02);
    } catch (e) {}
  },
  noise(dur, vol) {
    if (!this.ctx || !this.enabled) return;
    try {
      const t = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol || 0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.buffer = buf; src.connect(gain); gain.connect(this.ctx.destination);
      src.start(t);
    } catch (e) {}
  },
  play(kind) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    switch (kind) {
      case 'click': this.tone(660, 0.06, 'sine', 0.05); break;
      case 'skill': this.tone(440, 0.12, 'triangle', 0.09, 880); break;
      case 'attack': this.tone(180, 0.12, 'square', 0.06, 90); this.noise(0.08, 0.04); break;
      case 'hit': this.noise(0.14, 0.09); this.tone(120, 0.14, 'sawtooth', 0.05, 60); break;
      case 'crit': this.tone(880, 0.18, 'square', 0.09, 220); this.noise(0.18, 0.08); break;
      case 'heal': this.tone(523, 0.16, 'sine', 0.08); setTimeout(() => this.tone(784, 0.18, 'sine', 0.08), 90); break;
      case 'capture': this.tone(392, 0.12, 'sine', 0.08); setTimeout(() => this.tone(587, 0.14, 'sine', 0.08), 100); setTimeout(() => this.tone(784, 0.2, 'sine', 0.09), 210); break;
      case 'ball': this.tone(520, 0.08, 'triangle', 0.06, 760); break;
      case 'shield': this.tone(300, 0.18, 'sine', 0.07, 520); break;
      case 'ultimate': this.tone(120, 0.45, 'sawtooth', 0.1, 1200); this.noise(0.4, 0.1); setTimeout(() => this.tone(1046, 0.3, 'square', 0.08), 300); break;
      case 'levelup': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.16, 'triangle', 0.08), i * 90)); break;
      case 'coin': this.tone(988, 0.08, 'sine', 0.07); setTimeout(() => this.tone(1319, 0.12, 'sine', 0.07), 70); break;
      case 'victory': [523, 659, 784, 1046, 1319].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, 'triangle', 0.08), i * 110)); break;
      case 'defeat': [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, 0.28, 'sine', 0.08), i * 160)); break;
      case 'ad': this.tone(660, 0.1, 'sine', 0.06); setTimeout(() => this.tone(880, 0.14, 'sine', 0.06), 100); break;
      case 'page': this.tone(520, 0.05, 'sine', 0.04, 700); break;
      default: break;
    }
  }
};
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('pointerdown', function () { Sfx.init(); });
  window.addEventListener('keydown', function () { Sfx.init(); });
}
