/**
 * Optional procedural Web Audio coil tattoo machine buzz synthesizer.
 * Muted by default. Only initializes AudioContext upon explicit user toggle.
 */

class MachineBuzzController {
  private ctx: AudioContext | null = null;
  private oscMain: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private lfo: OscillatorNode | null = null;
  private masterGain: GainNode | null = null;
  private running = false;

  public start(): void {
    if (this.running || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    const now = this.ctx.currentTime;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(145, now);
    filter.Q.setValueAtTime(2.6, now);

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(520, now);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.032, now + 0.18);

    this.oscMain = this.ctx.createOscillator();
    this.oscMain.type = 'sawtooth';
    this.oscMain.frequency.setValueAtTime(118, now);

    this.oscSub = this.ctx.createOscillator();
    this.oscSub.type = 'square';
    this.oscSub.frequency.setValueAtTime(59, now);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.28, now);

    // Subtle coil chatter modulation
    this.lfo = this.ctx.createOscillator();
    this.lfo.frequency.setValueAtTime(14, now);
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(5, now);

    this.lfo.connect(lfoGain);
    lfoGain.connect(this.oscMain.frequency);

    this.oscMain.connect(filter);
    this.oscSub.connect(subGain);
    subGain.connect(filter);

    filter.connect(lowpass);
    lowpass.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.oscMain.start(now);
    this.oscSub.start(now);
    this.lfo.start(now);
    this.running = true;
  }

  public stop(): void {
    if (!this.running || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      if (this.masterGain) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.04);
      }
      const ctxToClose = this.ctx;
      const nodes = [this.oscMain, this.oscSub, this.lfo];
      window.setTimeout(() => {
        nodes.forEach((n) => {
          try {
            n?.stop();
            n?.disconnect();
          } catch {
            // already stopped
          }
        });
        ctxToClose.close().catch(() => undefined);
      }, 150);
    } catch {
      // safe cleanup
    }
    this.ctx = null;
    this.oscMain = null;
    this.oscSub = null;
    this.lfo = null;
    this.masterGain = null;
    this.running = false;
  }

  public isRunning(): boolean {
    return this.running;
  }
}

export const machineBuzz = new MachineBuzzController();
