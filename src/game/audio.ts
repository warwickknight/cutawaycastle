// Retro chiptune / medieval Web Audio API sound effects

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicMood: 'court' | 'dungeon' | 'grounds' | 'market' | 'ball' = 'court';

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMood(mood: 'court' | 'dungeon' | 'grounds' | 'market' | 'ball'): void {
    this.musicMood = mood;
  }

  public startMusic(): void {
    if (this.musicTimer !== null) return;
    // 1. Court (D Dorian Elizabethan pavane)
    const courtMelody = [
      293.66, 349.23, 392.0, 440.0, 493.88, 440.0, 392.0, 349.23,
      329.63, 261.63, 293.66, 329.63, 349.23, 293.66, 293.66, 0,
      440.0, 523.25, 493.88, 440.0, 392.0, 349.23, 329.63, 293.66,
      329.63, 349.23, 392.0, 329.63, 293.66, 0, 293.66, 0,
    ];
    const courtBass = [
      146.83, 0, 0, 0, 130.81, 0, 0, 0,
      110.0, 0, 0, 0, 146.83, 0, 110.0, 0,
      146.83, 0, 0, 0, 130.81, 0, 0, 0,
      110.0, 0, 130.81, 0, 146.83, 0, 0, 0,
    ];
    // 2. Dungeon & Guy's Cliffe Caves (mysterious A minor)
    const dungeonMelody = [
      220.0, 0, 261.63, 246.94, 220.0, 0, 196.0, 0,
      174.61, 0, 196.0, 220.0, 164.81, 0, 0, 0,
    ];
    // 3. Sunlit Grounds, Farm & Forest of Arden (bright pastoral G major)
    const groundsMelody = [
      392.0, 493.88, 587.33, 493.88, 523.25, 493.88, 440.0, 392.0,
      329.63, 392.0, 440.0, 493.88, 440.0, 0, 392.0, 0,
    ];
    const groundsBass = [
      196.0, 0, 0, 0, 130.81, 0, 146.83, 0,
      164.81, 0, 146.83, 0, 196.0, 0, 0, 0,
    ];
    // 4. Warwick Market Square (cheerful Tudor jig in C major)
    const marketMelody = [
      523.25, 587.33, 659.25, 523.25, 698.46, 659.25, 587.33, 493.88,
      523.25, 659.25, 783.99, 659.25, 587.33, 493.88, 523.25, 0,
    ];
    const marketBass = [
      261.63, 0, 196.0, 0, 174.61, 0, 196.0, 0,
      261.63, 0, 196.0, 0, 196.0, 0, 261.63, 0,
    ];
    // 5. Queen's Masquerade Ball (candlelit royal lute pavane in A major)
    const ballMelody = [
      440.0, 554.37, 659.25, 554.37, 587.33, 659.25, 554.37, 493.88,
      440.0, 493.88, 554.37, 659.25, 554.37, 493.88, 440.0, 0,
    ];
    const ballBass = [
      220.0, 0, 0, 0, 146.83, 0, 164.81, 0,
      220.0, 0, 164.81, 0, 220.0, 0, 0, 0,
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      if (this.musicMood === 'dungeon') {
        const m = dungeonMelody[this.musicStep % dungeonMelody.length];
        if (m > 0) this.playTone(m, 0.34, 'triangle', 0.028);
        if (this.musicStep % 4 === 0) this.playTone(110.0, 0.5, 'sine', 0.025);
      } else if (this.musicMood === 'grounds') {
        const idx = this.musicStep % groundsMelody.length;
        if (groundsMelody[idx] > 0) this.playTone(groundsMelody[idx], 0.24, 'sine', 0.03);
        if (groundsBass[idx] > 0) this.playTone(groundsBass[idx], 0.42, 'triangle', 0.022);
      } else if (this.musicMood === 'market') {
        const idx = this.musicStep % marketMelody.length;
        if (marketMelody[idx] > 0) this.playTone(marketMelody[idx], 0.18, 'triangle', 0.032);
        if (marketBass[idx] > 0) this.playTone(marketBass[idx], 0.3, 'sine', 0.024);
      } else if (this.musicMood === 'ball') {
        const idx = this.musicStep % ballMelody.length;
        if (ballMelody[idx] > 0) this.playTone(ballMelody[idx], 0.28, 'triangle', 0.034);
        if (ballBass[idx] > 0) this.playTone(ballBass[idx], 0.46, 'sine', 0.026);
      } else {
        const idx = this.musicStep % courtMelody.length;
        const m = courtMelody[idx];
        const b = courtBass[idx];
        if (m > 0) this.playTone(m, 0.24, 'triangle', 0.032);
        if (b > 0) this.playTone(b, 0.42, 'sine', 0.026);
      }
      this.musicStep++;
    }, 340);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public jump(): void {
    this.playTone(220, 0.14, 'square', 0.06, 0, 440);
  }

  public step(): void {
    this.playTone(110 + Math.random() * 25, 0.045, 'triangle', 0.04);
  }

  public climb(): void {
    this.playTone(165, 0.05, 'triangle', 0.045, 0, 195);
  }

  public talk(): void {
    this.playTone(340 + Math.random() * 90, 0.05, 'square', 0.04);
  }

  public pickup(): void {
    this.playTone(523.25, 0.09, 'square', 0.07, 0);
    this.playTone(659.25, 0.09, 'square', 0.07, 0.08);
    this.playTone(783.99, 0.16, 'square', 0.07, 0.16);
  }

  public clue(): void {
    this.playTone(440, 0.1, 'triangle', 0.08, 0);
    this.playTone(554.37, 0.14, 'triangle', 0.08, 0.09);
  }

  public secret(): void {
    // Medieval lute-like arpeggio
    const notes = [293.66, 349.23, 440, 523.25, 587.33, 698.46, 880];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, 'triangle', 0.09, i * 0.07);
    });
  }

  public error(): void {
    this.playTone(180, 0.12, 'sawtooth', 0.06, 0, 130);
    this.playTone(140, 0.16, 'sawtooth', 0.06, 0.12, 100);
  }

  public bell(): void {
    this.playTone(587.33, 0.65, 'triangle', 0.11, 0);
    this.playTone(880, 0.5, 'sine', 0.07, 0.01);
    this.playTone(1174.66, 0.35, 'sine', 0.04, 0.02);
  }

  public firework(): void {
    // Soft, gentle distant pop (no harsh high-pitched square beep)
    this.playTone(140, 0.14, 'triangle', 0.035, 0, 55);
  }

  public fanfare(): void {
    // Elizabethan victory fanfare
    const seq: Array<[number, number, number]> = [
      [392.0, 0.14, 0],
      [523.25, 0.14, 0.14],
      [659.25, 0.14, 0.28],
      [783.99, 0.28, 0.42],
      [659.25, 0.14, 0.72],
      [783.99, 0.45, 0.88],
    ];
    seq.forEach(([f, d, t]) => {
      this.playTone(f, d, 'square', 0.075, t);
      this.playTone(f * 0.5, d, 'triangle', 0.06, t);
    });
  }
}

export const sfx = new SoundEngine();
