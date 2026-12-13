class SirenEngine {
  private ctx: AudioContext | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscHarmonic: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private sweepInterval: number | null = null;
  private active = false;

  private ensureContext(): AudioContext | null {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Call during a user tap gesture (e.g. starting SOS countdown)
   * so the browser unlocks audio for automatic siren playback when countdown reaches 0.
   */
  public prime(): void {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.02);
    } catch {
      // Ignore audio prime failures
    }
  }

  /**
   * Plays a crisp alert beep on each countdown second.
   */
  public playCountdownTick(secondsLeft: number): void {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(secondsLeft <= 1 ? 1050 : 780, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
    } catch {
      // Ignore beep failure
    }
  }

  public start(): boolean {
    if (this.active) return true;
    const ctx = this.ensureContext();
    if (!ctx) {
      return false;
    }

    try {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.68, ctx.currentTime + 0.08);
      gain.connect(ctx.destination);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(780, ctx.currentTime);

      const osc2 = ctx.createOscillator();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(1120, ctx.currentTime);

      const subGain = ctx.createGain();
      subGain.gain.value = 0.4;

      osc1.connect(gain);
      osc2.connect(subGain);
      subGain.connect(gain);

      osc1.start();
      osc2.start();

      let high = false;
      const runSweep = () => {
        if (!this.ctx || !this.oscPrimary || !this.oscHarmonic) return;
        const now = this.ctx.currentTime;
        high = !high;
        const target1 = high ? 1520 : 760;
        const target2 = high ? 1920 : 1040;
        this.oscPrimary.frequency.cancelScheduledValues(now);
        this.oscPrimary.frequency.linearRampToValueAtTime(target1, now + 0.34);
        this.oscHarmonic.frequency.cancelScheduledValues(now);
        this.oscHarmonic.frequency.linearRampToValueAtTime(target2, now + 0.34);
      };

      runSweep();
      const intervalId = window.setInterval(runSweep, 380);

      this.ctx = ctx;
      this.oscPrimary = osc1;
      this.oscHarmonic = osc2;
      this.gainNode = gain;
      this.sweepInterval = intervalId;
      this.active = true;
      return true;
    } catch {
      this.stop();
      return false;
    }
  }

  public stop(): void {
    if (this.sweepInterval !== null) {
      window.clearInterval(this.sweepInterval);
      this.sweepInterval = null;
    }
    try {
      if (this.gainNode && this.ctx) {
        this.gainNode.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      }
      this.oscPrimary?.stop();
      this.oscHarmonic?.stop();
      this.oscPrimary?.disconnect();
      this.oscHarmonic?.disconnect();
      this.gainNode?.disconnect();
    } catch {
      // Ignore audio teardown errors
    } finally {
      this.oscPrimary = null;
      this.oscHarmonic = null;
      this.gainNode = null;
      this.active = false;
    }
  }

  public isActive(): boolean {
    return this.active;
  }
}

export const sirenEngine = new SirenEngine();
