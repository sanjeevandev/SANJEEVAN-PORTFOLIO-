export class SkateAudioEngine {
  private ctx: AudioContext | null = null;
  private rollGain: GainNode | null = null;
  private rollFilter: BiquadFilterNode | null = null;
  private grindGain: GainNode | null = null;
  private grindFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private initialized = false;

  init(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Create reusable 2-second noise buffer
      const length = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Soft brown/pinkish rolling texture
        data[i] = (lastOut + 0.08 * white) / 1.08;
        lastOut = data[i];
      }
      this.noiseBuffer = buffer;

      // Continuous Rolling Wheels
      const rollSrc = ctx.createBufferSource();
      rollSrc.buffer = buffer;
      rollSrc.loop = true;
      const rollFilter = ctx.createBiquadFilter();
      rollFilter.type = 'bandpass';
      rollFilter.frequency.value = 180;
      rollFilter.Q.value = 1.1;
      const rollGain = ctx.createGain();
      rollGain.gain.value = 0;
      rollSrc.connect(rollFilter);
      rollFilter.connect(rollGain);
      rollGain.connect(ctx.destination);
      rollSrc.start();
      this.rollFilter = rollFilter;
      this.rollGain = rollGain;

      // Continuous Metallic Grind
      const grindSrc = ctx.createBufferSource();
      grindSrc.buffer = buffer;
      grindSrc.loop = true;
      const grindFilter = ctx.createBiquadFilter();
      grindFilter.type = 'bandpass';
      grindFilter.frequency.value = 1850;
      grindFilter.Q.value = 4.5;
      const grindGain = ctx.createGain();
      grindGain.gain.value = 0;
      grindSrc.connect(grindFilter);
      grindFilter.connect(grindGain);
      grindGain.connect(ctx.destination);
      grindSrc.start();
      this.grindFilter = grindFilter;
      this.grindGain = grindGain;

      // Subtle Wind / City Ambience
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = buffer;
      windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.value = 320;
      const windGain = ctx.createGain();
      windGain.gain.value = 0;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ctx.destination);
      windSrc.start();
      this.windGain = windGain;

      this.initialized = true;
    } catch {
      // Audio unavailable
    }
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (m && this.ctx) {
      const now = this.ctx.currentTime;
      this.rollGain?.gain.setTargetAtTime(0, now, 0.05);
      this.grindGain?.gain.setTargetAtTime(0, now, 0.05);
      this.windGain?.gain.setTargetAtTime(0, now, 0.05);
    }
  }

  updateContinuous(speed: number, grounded: boolean, grinding: boolean): void {
    if (!this.ctx || !this.initialized || this.muted) return;
    const now = this.ctx.currentTime;
    const absSpeed = Math.abs(speed);

    // Rolling concrete sound
    const targetRoll = grounded && !grinding && absSpeed > 0.6 ? Math.min(0.24, absSpeed * 0.008) : 0;
    this.rollGain?.gain.setTargetAtTime(targetRoll, now, 0.05);
    this.rollFilter?.frequency.setTargetAtTime(140 + absSpeed * 18, now, 0.06);

    // Metallic grind sound
    const targetGrind = grinding ? Math.min(0.22, 0.09 + absSpeed * 0.005) : 0;
    this.grindGain?.gain.setTargetAtTime(targetGrind, now, 0.03);
    this.grindFilter?.frequency.setTargetAtTime(1500 + absSpeed * 35, now, 0.05);

    // Wind ambience
    const targetWind = Math.min(0.12, 0.015 + absSpeed * 0.003);
    this.windGain?.gain.setTargetAtTime(targetWind, now, 0.1);
  }

  playPop(): void {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.085);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playLand(intensity = 0.5): void {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    gain.gain.setValueAtTime(Math.min(0.32, 0.1 + intensity * 0.22), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playPush(): void {
    if (!this.ctx || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 900;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.12);
  }

  playBail(): void {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.25);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  playPickup(): void {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.setValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  playMenuClick(): void {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  dispose(): void {
    try {
      void this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
    this.initialized = false;
  }
}
