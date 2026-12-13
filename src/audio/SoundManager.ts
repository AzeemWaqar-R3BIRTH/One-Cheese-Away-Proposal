export interface SoundPreferences {
  enabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  musicPaused: boolean;
}

const STORAGE_KEY = 'rex_unfold_sound_prefs_v1';

// Warm 4-bar chord cycle: Dm9 -> BbMaj7 -> Gm9 -> Am7 (late-night editorial lounge groove)
const CHORD_PROGRESSION: ReadonlyArray<{
  bass: number;
  notes: readonly number[];
  melodyPool: readonly number[];
}> = [
  {
    bass: 73.42, // D2
    notes: [146.83, 220.0, 261.63, 329.63], // D3 A3 C4 E4
    melodyPool: [440.0, 523.25, 587.33, 659.25],
  },
  {
    bass: 58.27, // Bb1
    notes: [116.54, 174.61, 220.0, 293.66], // Bb2 F3 A3 D4
    melodyPool: [349.23, 440.0, 523.25, 587.33],
  },
  {
    bass: 98.0, // G2
    notes: [196.0, 233.08, 293.66, 349.23], // G3 Bb3 D4 F4
    melodyPool: [392.0, 440.0, 523.25, 659.25],
  },
  {
    bass: 110.0, // A2
    notes: [110.0, 196.0, 261.63, 329.63], // A2 G3 C4 E4
    melodyPool: [329.63, 392.0, 523.25, 587.33],
  },
];

// Sparse syncopated 8-step-per-bar pluck motif (-1 = rest, >=0 = melodyPool index)
const PLUCK_PATTERN: readonly number[] = [
  0, -1, 2, -1, -1, 1, -1, 3,
  -1, 1, -1, 2, 0, -1, 3, -1,
  0, -1, -1, 2, -1, 3, 1, -1,
  -1, 2, 0, -1, 3, -1, 1, -1,
];

class CentralizedSoundManager {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicBus: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private noiseShakerBuffer: AudioBuffer | null = null;

  private musicPlaying = false;
  private schedulerTimer: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;

  private lastScratchTime = 0;
  private lastReceiptTick = 0;
  private listeners = new Set<(prefs: SoundPreferences) => void>();

  private prefs: SoundPreferences = {
    enabled: false,
    sfxVolume: 0.65,
    musicVolume: 0.25,
    musicPaused: false,
  };

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SoundPreferences>;
          this.prefs = {
            enabled: Boolean(parsed.enabled),
            sfxVolume:
              typeof parsed.sfxVolume === 'number'
                ? Math.max(0, Math.min(1, parsed.sfxVolume))
                : 0.65,
            musicVolume:
              typeof parsed.musicVolume === 'number'
                ? Math.max(0, Math.min(1, parsed.musicVolume))
                : 0.25,
            musicPaused: Boolean(parsed.musicPaused),
          };
        }
      } catch {
        // Ignore storage access failures
      }
    }
  }

  public subscribe(listener: (prefs: SoundPreferences) => void): () => void {
    this.listeners.add(listener);
    listener({ ...this.prefs });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = { ...this.prefs };
    this.listeners.forEach((fn) => fn(snapshot));
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignore storage failures
      }
    }
  }

  public getPrefs(): SoundPreferences {
    return { ...this.prefs };
  }

  private musicTargetGain(): number {
    return this.prefs.enabled && !this.prefs.musicPaused
      ? this.prefs.musicVolume * 0.42
      : 0;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.prefs.enabled ? this.prefs.sfxVolume : 0;
      this.sfxGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicTargetGain();
      this.musicGain.connect(this.ctx.destination);

      this.noiseShakerBuffer = this.createNoiseBuffer(this.ctx, 0.08);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public enableWithUserGesture(startMusic = true): void {
    this.prefs.enabled = true;
    const ctx = this.ensureContext();
    if (ctx && this.sfxGain && this.musicGain) {
      const now = ctx.currentTime;
      this.sfxGain.gain.setTargetAtTime(this.prefs.sfxVolume, now, 0.04);
      this.musicGain.gain.setTargetAtTime(this.musicTargetGain(), now, 0.25);
      if (startMusic && !this.prefs.musicPaused) {
        this.startAmbientSoundscape();
      }
    }
    this.emit();
  }

  public disableSilent(): void {
    this.prefs.enabled = false;
    if (this.ctx && this.sfxGain && this.musicGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.setTargetAtTime(0, now, 0.05);
      this.musicGain.gain.setTargetAtTime(0, now, 0.1);
    }
    this.stopAmbientScheduler();
    this.emit();
  }

  public toggleMute(): void {
    if (this.prefs.enabled) {
      this.disableSilent();
    } else {
      this.enableWithUserGesture(true);
    }
  }

  public setSfxVolume(vol: number): void {
    this.prefs.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.sfxGain && this.prefs.enabled) {
      this.sfxGain.gain.setTargetAtTime(this.prefs.sfxVolume, this.ctx.currentTime, 0.04);
    }
    this.emit();
  }

  public setMusicVolume(vol: number): void {
    this.prefs.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.musicGain && this.prefs.enabled && !this.prefs.musicPaused) {
      this.musicGain.gain.setTargetAtTime(
        this.musicTargetGain(),
        this.ctx.currentTime,
        0.08,
      );
    }
    this.emit();
  }

  public toggleMusicPaused(): void {
    this.prefs.musicPaused = !this.prefs.musicPaused;
    if (this.prefs.enabled) {
      const ctx = this.ensureContext();
      if (ctx && this.musicGain) {
        if (this.prefs.musicPaused) {
          this.musicGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
          this.stopAmbientScheduler();
        } else {
          this.startAmbientSoundscape();
          this.musicGain.gain.setTargetAtTime(
            this.musicTargetGain(),
            ctx.currentTime,
            0.25,
          );
        }
      }
    }
    this.emit();
  }

  private ensureMusicBus(ctx: AudioContext): BiquadFilterNode | null {
    if (!this.musicGain) return null;
    if (this.musicBus) return this.musicBus;

    // Warm master lowpass with gentle breathing LFO
    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 1450;
    masterFilter.Q.value = 0.55;
    masterFilter.connect(this.musicGain);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14; // Slow 7-second organic filter sweep
    lfoGain.gain.value = 340;
    lfo.connect(lfoGain);
    lfoGain.connect(masterFilter.frequency);
    lfo.start();
    this.lfoOsc = lfo;

    // Subtle stereo-feel dotted-8th feedback delay for electric keys & plucks
    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.34;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = 'lowpass';
    delayTone.frequency.value = 1100;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.32;

    delay.connect(delayTone);
    delayTone.connect(feedback);
    feedback.connect(delay);
    delayTone.connect(delayWet);
    delayWet.connect(masterFilter);

    this.musicBus = masterFilter;
    this.delayNode = delay;
    return masterFilter;
  }

  private scheduleWarmChord(ctx: AudioContext, bus: AudioNode, time: number, chordIndex: number, barSec: number): void {
    const chord = CHORD_PROGRESSION[chordIndex];

    // Deep warm sub-bass root note with gentle fade
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(chord.bass, time);
    bassGain.gain.setValueAtTime(0.0001, time);
    bassGain.gain.linearRampToValueAtTime(0.22, time + 0.12);
    bassGain.gain.setTargetAtTime(0.14, time + 0.5, 0.4);
    bassGain.gain.setTargetAtTime(0.0001, time + barSec - 0.18, 0.08);
    bassOsc.connect(bassGain);
    bassGain.connect(bus);
    bassOsc.start(time);
    bassOsc.stop(time + barSec + 0.08);

    // Rhodes-style breathing electric chord voicing
    chord.notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, time);

      const peak = idx === 0 ? 0.12 : 0.085;
      noteGain.gain.setValueAtTime(0.0001, time);
      noteGain.gain.linearRampToValueAtTime(peak, time + 0.18 + idx * 0.03);
      noteGain.gain.setTargetAtTime(peak * 0.55, time + barSec * 0.45, 0.45);
      noteGain.gain.setTargetAtTime(0.0001, time + barSec - 0.22, 0.1);

      osc.connect(noteGain);
      noteGain.connect(bus);
      osc.start(time);
      osc.stop(time + barSec + 0.1);
    });
  }

  private schedulePluckNote(ctx: AudioContext, bus: AudioNode, time: number, freq: number): void {
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, time);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.22, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.095, time + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.58);

    osc.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(bus);
    if (this.delayNode) {
      gain.connect(this.delayNode);
    }

    osc.start(time);
    harmonic.start(time);
    osc.stop(time + 0.62);
    harmonic.stop(time + 0.62);
  }

  private scheduleSoftPulse(ctx: AudioContext, bus: AudioNode, time: number, stepInBar: number): void {
    // Soft muted heartbeat kick on step 0 and subtle ghost on step 5 (out of 8)
    if (stepInBar === 0 || stepInBar === 5) {
      const kick = ctx.createOscillator();
      const kGain = ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(88, time);
      kick.frequency.exponentialRampToValueAtTime(42, time + 0.09);

      const level = stepInBar === 0 ? 0.18 : 0.1;
      kGain.gain.setValueAtTime(0.0001, time);
      kGain.gain.linearRampToValueAtTime(level, time + 0.008);
      kGain.gain.exponentialRampToValueAtTime(0.0008, time + 0.18);

      kick.connect(kGain);
      kGain.connect(bus);
      kick.start(time);
      kick.stop(time + 0.2);
    }

    // Whisper-soft brushed shaker on off-beats (steps 2, 4, 6)
    if (stepInBar % 2 === 0 && stepInBar > 0 && this.noiseShakerBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseShakerBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 4600;
      bp.Q.value = 1.4;

      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.0001, time);
      sGain.gain.linearRampToValueAtTime(0.028, time + 0.006);
      sGain.gain.exponentialRampToValueAtTime(0.0005, time + 0.055);

      src.connect(bp);
      bp.connect(sGain);
      sGain.connect(bus);
      src.start(time);
      src.stop(time + 0.065);
    }
  }

  private startAmbientSoundscape(): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain || this.musicPlaying) return;
    const bus = this.ensureMusicBus(ctx);
    if (!bus) return;

    this.musicPlaying = true;
    const stepDuration = 0.34; // ~88 BPM 8th-note grid: relaxed, warm, and engaging
    const barDuration = stepDuration * 8;
    this.nextStepTime = ctx.currentTime + 0.04;

    const tick = () => {
      if (!this.musicPlaying || !this.ctx || !this.musicBus) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      if (this.nextStepTime < this.ctx.currentTime - 0.5) {
        this.nextStepTime = this.ctx.currentTime + 0.04;
      }

      const lookahead = 0.24;
      while (this.nextStepTime < this.ctx.currentTime + lookahead) {
        const barIdx = Math.floor(this.currentStep / 8) % CHORD_PROGRESSION.length;
        const stepInBar = this.currentStep % 8;

        if (stepInBar === 0) {
          this.scheduleWarmChord(this.ctx, this.musicBus, this.nextStepTime, barIdx, barDuration);
        }

        const patternIdx = this.currentStep % PLUCK_PATTERN.length;
        const melodyDegree = PLUCK_PATTERN[patternIdx];
        if (melodyDegree >= 0) {
          const freq = CHORD_PROGRESSION[barIdx].melodyPool[melodyDegree];
          if (freq) {
            this.schedulePluckNote(this.ctx, this.musicBus, this.nextStepTime, freq);
          }
        }

        this.scheduleSoftPulse(this.ctx, this.musicBus, this.nextStepTime, stepInBar);

        this.nextStepTime += stepDuration;
        this.currentStep = (this.currentStep + 1) % (CHORD_PROGRESSION.length * 8);
      }
    };

    tick();
    this.schedulerTimer = window.setInterval(tick, 100);
  }

  private stopAmbientScheduler(): void {
    this.musicPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.lfoOsc) {
      // Keep bus reusable across unmute cycles without dangling timers
    }
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public playBoxOpen(): void {
    if (!this.prefs.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Cardboard slide + suction pop
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.35);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.exponentialRampToValueAtTime(920, now + 0.25);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);

    // Warm reveal harmonic
    const osc = ctx.createOscillator();
    const oscG = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(293.66, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.42);
    oscG.gain.setValueAtTime(0.001, now + 0.14);
    oscG.gain.linearRampToValueAtTime(0.16, now + 0.22);
    oscG.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(oscG);
    oscG.connect(this.sfxGain);
    osc.start(now + 0.14);
    osc.stop(now + 0.6);
  }

  public playPaperUnfold(): void {
    if (!this.prefs.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.22);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playReceiptTick(): void {
    if (!this.prefs.enabled) return;
    const perfNow = performance.now();
    if (perfNow - this.lastReceiptTick < 65) return;
    this.lastReceiptTick = perfNow;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.028);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  public playScratch(): void {
    if (!this.prefs.enabled) return;
    const perfNow = performance.now();
    if (perfNow - this.lastScratchTime < 75) return;
    this.lastScratchTime = perfNow;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.07);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    filter.Q.value = 2.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.068);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playIngredientPlace(layerIndex = 0): void {
    if (!this.prefs.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const freq = pentatonic[Math.abs(layerIndex) % pentatonic.length];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playSizzle(): void {
    if (!this.prefs.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.45);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playConfirm(): void {
    if (!this.prefs.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = now + idx * 0.07;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  public playTransition(): void {
    if (!this.prefs.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(196, now);
    osc.frequency.exponentialRampToValueAtTime(130.81, now + 0.3);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  public playBell(): void {
    if (!this.prefs.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    [1318.5, 2637.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(idx === 0 ? 0.22 : 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + 0.68);
    });
  }

  public playDinoRoar(): void {
    if (!this.prefs.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.38);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.38);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.42);
  }
}

export const soundManager = new CentralizedSoundManager();
