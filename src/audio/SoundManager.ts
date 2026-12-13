export interface SoundPreferences {
  enabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  musicPaused: boolean;
}

const STORAGE_KEY = 'rex_unfold_sound_prefs_v1';

class CentralizedSoundManager {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicOscillators: OscillatorNode[] = [];
  private musicPlaying = false;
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
      this.musicGain.gain.value =
        this.prefs.enabled && !this.prefs.musicPaused
          ? this.prefs.musicVolume * 0.16
          : 0;
      this.musicGain.connect(this.ctx.destination);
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
      this.musicGain.gain.setTargetAtTime(
        this.prefs.musicPaused ? 0 : this.prefs.musicVolume * 0.16,
        now,
        0.2,
      );
      if (startMusic && !this.prefs.musicPaused && !this.musicPlaying) {
        this.startAmbientPad();
      }
    }
    this.emit();
  }

  public disableSilent(): void {
    this.prefs.enabled = false;
    if (this.ctx && this.sfxGain && this.musicGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.setTargetAtTime(0, now, 0.05);
      this.musicGain.gain.setTargetAtTime(0, now, 0.08);
    }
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
        this.prefs.musicVolume * 0.16,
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
          this.musicGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        } else {
          if (!this.musicPlaying) this.startAmbientPad();
          this.musicGain.gain.setTargetAtTime(
            this.prefs.musicVolume * 0.16,
            ctx.currentTime,
            0.25,
          );
        }
      }
    }
    this.emit();
  }

  private startAmbientPad(): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain || this.musicPlaying) return;
    this.musicPlaying = true;
    // Warm D-minor9 analog pad (low subtle frequencies, never fatiguing)
    const freqs = [146.83, 220.0, 261.63, 329.63];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    filter.Q.value = 0.7;
    filter.connect(this.musicGain);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4;
      oscGain.gain.value = idx === 0 ? 0.4 : 0.2;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      this.musicOscillators.push(osc);
    });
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
