class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  
  // Track gain nodes
  private rainGain: GainNode | null = null;
  private forestGain: GainNode | null = null;
  private pinkNoiseGain: GainNode | null = null;
  private bowlGain: GainNode | null = null;

  // Sound source nodes
  private rainSource: AudioBufferSourceNode | null = null;
  private forestSource: AudioBufferSourceNode | null = null;
  private pinkNoiseSource: AudioBufferSourceNode | null = null;
  private bowlTimer: number | null = null;

  private isInitialized = false;
  private isPlaying = false;

  private volumes = {
    rain: 0.35,
    forest: 0.25,
    pinkNoise: 0.15,
    bowl: 0.4,
    master: 0.75,
  };

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volumes.master, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Setup channels
      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.setValueAtTime(this.volumes.rain, this.ctx.currentTime);
      this.rainGain.connect(this.masterGain);

      this.forestGain = this.ctx.createGain();
      this.forestGain.gain.setValueAtTime(this.volumes.forest, this.ctx.currentTime);
      this.forestGain.connect(this.masterGain);

      this.pinkNoiseGain = this.ctx.createGain();
      this.pinkNoiseGain.gain.setValueAtTime(this.volumes.pinkNoise, this.ctx.currentTime);
      this.pinkNoiseGain.connect(this.masterGain);

      this.bowlGain = this.ctx.createGain();
      this.bowlGain.gain.setValueAtTime(this.volumes.bowl, this.ctx.currentTime);
      this.bowlGain.connect(this.masterGain);

      this.isInitialized = true;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Generate continuous procedural pink noise buffer
  private createPinkNoiseBuffer(durationSeconds = 5): AudioBuffer {
    if (!this.ctx) throw new Error('AudioContext missing');
    const bufferSize = this.ctx.sampleRate * durationSeconds;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  // Start Rain Synth
  private startRain() {
    if (!this.ctx || !this.rainGain) return;
    const buffer = this.createPinkNoiseBuffer(6);
    this.rainSource = this.ctx.createBufferSource();
    this.rainSource.buffer = buffer;
    this.rainSource.loop = true;

    // Highpass + Lowpass filter for cozy rainfall character
    const highpass = this.ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(400, this.ctx.currentTime);

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(2800, this.ctx.currentTime);

    this.rainSource.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(this.rainGain);
    this.rainSource.start();
  }

  // Start Forest Wind Synth
  private startForest() {
    if (!this.ctx || !this.forestGain) return;
    const buffer = this.createPinkNoiseBuffer(8);
    this.forestSource = this.ctx.createBufferSource();
    this.forestSource.buffer = buffer;
    this.forestSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);
    filter.Q.setValueAtTime(2.5, this.ctx.currentTime);

    // LFO for slow wind rustle modulation
    const lfo = this.ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.12, this.ctx.currentTime);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(140, this.ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    this.forestSource.connect(filter);
    filter.connect(this.forestGain);
    this.forestSource.start();
  }

  // Start Pure Pink Noise
  private startPinkNoise() {
    if (!this.ctx || !this.pinkNoiseGain) return;
    const buffer = this.createPinkNoiseBuffer(6);
    this.pinkNoiseSource = this.ctx.createBufferSource();
    this.pinkNoiseSource.buffer = buffer;
    this.pinkNoiseSource.loop = true;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1200, this.ctx.currentTime);

    this.pinkNoiseSource.connect(lowpass);
    lowpass.connect(this.pinkNoiseGain);
    this.pinkNoiseSource.start();
  }

  // Tibetan Singing Bowl Strike
  public strikeTibetanBowl(fundamental = 216) {
    this.initContext();
    if (!this.ctx || !this.bowlGain) return;

    const now = this.ctx.currentTime;
    const partials = [
      { freq: fundamental, gain: 0.5, decay: 7.0 },
      { freq: fundamental * 2.76, gain: 0.35, decay: 5.5 },
      { freq: fundamental * 5.4, gain: 0.18, decay: 3.5 },
      { freq: fundamental * 8.9, gain: 0.08, decay: 2.0 },
    ];

    partials.forEach(({ freq, gain, decay }) => {
      if (!this.ctx || !this.bowlGain) return;
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      // Subtle frequency vibrato
      const vibrato = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      vibrato.frequency.setValueAtTime(2.5, now);
      vibGain.gain.setValueAtTime(1.2, now);
      vibrato.connect(vibGain);
      vibGain.connect(osc.frequency);
      vibrato.start();

      oscGain.gain.setValueAtTime(0, now);
      oscGain.gain.linearRampToValueAtTime(gain, now + 0.08);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(oscGain);
      oscGain.connect(this.bowlGain);

      osc.start(now);
      osc.stop(now + decay + 0.5);
      vibrato.stop(now + decay + 0.5);
    });
  }

  // Crystal Chime (for breath pacer phase changes & micro-win drop)
  public playChime(pitch = 528) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.5, now + 0.25);

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.8);
  }

  public startPlayback() {
    this.initContext();
    if (this.isPlaying) return;

    this.startRain();
    this.startForest();
    this.startPinkNoise();

    // Auto chime bowl periodically
    this.strikeTibetanBowl(216);
    this.bowlTimer = window.setInterval(() => {
      if (this.isPlaying && this.volumes.bowl > 0.05) {
        this.strikeTibetanBowl(216);
      }
    }, 18000);

    this.isPlaying = true;
  }

  public stopPlayback() {
    if (!this.isPlaying) return;
    try {
      this.rainSource?.stop();
      this.forestSource?.stop();
      this.pinkNoiseSource?.stop();
      if (this.bowlTimer) clearInterval(this.bowlTimer);
    } catch (e) {
      // safe ignore
    }
    this.isPlaying = false;
  }

  public togglePlayback(): boolean {
    if (this.isPlaying) {
      this.stopPlayback();
      return false;
    } else {
      this.startPlayback();
      return true;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public setChannelVolume(channel: 'rain' | 'forest' | 'pinkNoise' | 'bowl' | 'master', value: number) {
    const clamped = Math.max(0, Math.min(1, value));
    this.volumes[channel] = clamped;

    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (channel === 'master' && this.masterGain) {
      this.masterGain.gain.linearRampToValueAtTime(clamped, now + 0.05);
    } else if (channel === 'rain' && this.rainGain) {
      this.rainGain.gain.linearRampToValueAtTime(clamped, now + 0.05);
    } else if (channel === 'forest' && this.forestGain) {
      this.forestGain.gain.linearRampToValueAtTime(clamped, now + 0.05);
    } else if (channel === 'pinkNoise' && this.pinkNoiseGain) {
      this.pinkNoiseGain.gain.linearRampToValueAtTime(clamped, now + 0.05);
    } else if (channel === 'bowl' && this.bowlGain) {
      this.bowlGain.gain.linearRampToValueAtTime(clamped, now + 0.05);
    }
  }

  public getVolumes() {
    return { ...this.volumes };
  }
}

export const audioEngine = new AmbientAudioEngine();
