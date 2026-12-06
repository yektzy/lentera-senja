// Lentera Senja — audio.js
// Semua suara dibuat prosedural dengan WebAudio: tanpa file audio sama sekali.
// AudioContext dibuat malas (saat interaksi pertama) supaya tidak diblokir browser.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambientOn = false;
    this.muted = false;
  }

  // Dipanggil dari interaksi pertama (klik). Aman dipanggil berulang kali.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  // Satu nada sinus/triangle pendek dengan envelope naik-turun.
  tone(freq, dur, type = 'sine', vol = 0.18, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() {
    this.tone(660, 0.07, 'triangle', 0.12);
  }

  pickup() {
    this.tone(523, 0.12, 'sine', 0.16);
    this.tone(784, 0.18, 'sine', 0.16, 0.09);
  }

  unlock() {
    this.tone(392, 0.1, 'triangle', 0.14);
    this.tone(523, 0.14, 'triangle', 0.14, 0.08);
  }

  light() {
    // Desis api kecil: noise pendek + nada hangat naik.
    this.noiseBurst(0.25, 0.1);
    this.tone(330, 0.3, 'sine', 0.12, 0.05);
    this.tone(495, 0.4, 'sine', 0.1, 0.12);
  }

  denied() {
    this.tone(220, 0.12, 'square', 0.06);
    this.tone(185, 0.16, 'square', 0.06, 0.1);
  }

  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => this.tone(f, 0.5, 'sine', 0.16, i * 0.13));
    this.tone(1319, 0.9, 'sine', 0.1, 0.55);
  }

  // Semburan noise yang difilter — dipakai untuk desis api dan debur ombak.
  noiseBurst(dur, vol, freq = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  // Ambiens ombak: loop noise lambat yang naik-turun seperti debur.
  startAmbient() {
    if (!this.ctx || this.ambientOn) return;
    this.ambientOn = true;
    const len = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5 * (0.6 + 0.4 * Math.sin((i / len) * Math.PI * 2));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.05;
    // LFO pelan pada gain: ombak datang dan pergi tiap ~4 detik.
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.25;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start();
    lfo.start();
  }
}
