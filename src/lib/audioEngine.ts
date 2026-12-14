// Zero-dependency Web Audio synthesizer for the 3D flythrough experience
class AudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true;
  private droneGain: GainNode | null = null;
  private flightGain: GainNode | null = null;
  private flightFilter: BiquadFilterNode | null = null;
  private flightOsc: OscillatorNode | null = null;
  private initialized: boolean = false;

  constructor() {
    // Audio starts muted by default per web accessibility & autoplay policies
  }

  public init() {
    if (this.initialized || typeof window === "undefined") return;

    try {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();

      // Master drone setup (subtle deep spatial hum)
      const droneOsc1 = this.ctx.createOscillator();
      const droneOsc2 = this.ctx.createOscillator();
      const droneFilter = this.ctx.createBiquadFilter();
      this.droneGain = this.ctx.createGain();

      droneOsc1.type = "sine";
      droneOsc1.frequency.setValueAtTime(55, this.ctx.currentTime); // A1 note
      droneOsc2.type = "triangle";
      droneOsc2.frequency.setValueAtTime(110.2, this.ctx.currentTime); // A2 slight detune

      droneFilter.type = "lowpass";
      droneFilter.frequency.setValueAtTime(220, this.ctx.currentTime);

      this.droneGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      droneOsc1.connect(droneFilter);
      droneOsc2.connect(droneFilter);
      droneFilter.connect(this.droneGain);
      this.droneGain.connect(this.ctx.destination);

      droneOsc1.start();
      droneOsc2.start();

      // Flight whoosh generator (filtered noise/saw for wind rush during flight)
      this.flightOsc = this.ctx.createOscillator();
      this.flightFilter = this.ctx.createBiquadFilter();
      this.flightGain = this.ctx.createGain();

      this.flightOsc.type = "sawtooth";
      this.flightOsc.frequency.setValueAtTime(42, this.ctx.currentTime);

      this.flightFilter.type = "bandpass";
      this.flightFilter.frequency.setValueAtTime(260, this.ctx.currentTime);
      this.flightFilter.Q.setValueAtTime(3.5, this.ctx.currentTime);

      this.flightGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      this.flightOsc.connect(this.flightFilter);
      this.flightFilter.connect(this.flightGain);
      this.flightGain.connect(this.ctx.destination);

      this.flightOsc.start();
      this.initialized = true;
    } catch {
      // Web Audio unavailable, fails silently
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (!this.initialized && !muted) {
      this.init();
    }
    if (this.ctx && this.ctx.state === "suspended" && !muted) {
      this.ctx.resume();
    }

    if (!this.droneGain || !this.ctx) return;

    const t = this.ctx.currentTime;
    if (muted) {
      this.droneGain.gain.setTargetAtTime(0.0001, t, 0.15);
      if (this.flightGain) this.flightGain.gain.setTargetAtTime(0.0001, t, 0.15);
    } else {
      this.droneGain.gain.setTargetAtTime(0.038, t, 0.35);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public updateFlightVelocity(velocity: number) {
    if (this.isMuted || !this.flightGain || !this.flightFilter || !this.ctx) return;

    const speed = Math.min(Math.abs(velocity) / 25, 1.0); // 0 to 1
    const t = this.ctx.currentTime;

    // Modulate whoosh gain and cutoff frequency with scroll velocity
    const targetGain = speed > 0.05 ? speed * 0.045 : 0.0001;
    const targetFreq = 180 + speed * 680;

    this.flightGain.gain.setTargetAtTime(targetGain, t, 0.08);
    this.flightFilter.frequency.setTargetAtTime(targetFreq, t, 0.08);
  }

  public playBlip(tone: "low" | "mid" | "high" = "mid") {
    if (this.isMuted || !this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const freqMap = {
        low: 320,
        mid: 580,
        high: 1120,
      };

      osc.type = "sine";
      osc.frequency.setValueAtTime(freqMap[tone], t);
      osc.frequency.exponentialRampToValueAtTime(freqMap[tone] * 1.4, t + 0.06);

      gain.gain.setValueAtTime(0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.09);
    } catch {
      // Audio blip fail-safe
    }
  }

  public playStationJump() {
    if (this.isMuted || !this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(280, t);
      osc.frequency.exponentialRampToValueAtTime(840, t + 0.22);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.26);
    } catch {
      // Fallback
    }
  }
}

export const sound = new AudioEngine();
