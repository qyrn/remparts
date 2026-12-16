export type SoundName =
  | "arrow"
  | "bolt"
  | "cannon"
  | "explosion"
  | "sword"
  | "enemyDeath"
  | "build"
  | "sell"
  | "waveHorn"
  | "lifeLost"
  | "victory"
  | "defeat"
  | "denied"
  | "rally";

interface ToneSpec {
  from: number;
  to?: number;
  durationS: number;
  wave: OscillatorType;
  volume: number;
  delayS?: number;
}

interface NoiseSpec {
  durationS: number;
  filter: BiquadFilterType;
  frequency: number;
  volume: number;
  delayS?: number;
}

type SoundRecipe = { tones?: ToneSpec[]; noises?: NoiseSpec[] };

const MUTED_STORAGE_KEY = "remparts-muted";
const MASTER_VOLUME = 0.5;
const MIN_REPEAT_MS = 45;

const RECIPES: Record<SoundName, SoundRecipe> = {
  arrow: {
    noises: [{ durationS: 0.07, filter: "highpass", frequency: 3000, volume: 0.12 }],
    tones: [{ from: 900, to: 500, durationS: 0.05, wave: "triangle", volume: 0.05 }],
  },
  bolt: {
    tones: [
      { from: 400, to: 1200, durationS: 0.18, wave: "sine", volume: 0.12 },
      { from: 800, to: 2000, durationS: 0.12, wave: "sine", volume: 0.05, delayS: 0.03 },
    ],
  },
  cannon: {
    noises: [{ durationS: 0.25, filter: "lowpass", frequency: 400, volume: 0.45 }],
    tones: [{ from: 120, to: 40, durationS: 0.25, wave: "sine", volume: 0.35 }],
  },
  explosion: {
    noises: [{ durationS: 0.45, filter: "lowpass", frequency: 800, volume: 0.4 }],
    tones: [{ from: 80, to: 30, durationS: 0.4, wave: "sine", volume: 0.3 }],
  },
  sword: {
    tones: [{ from: 1800, to: 1400, durationS: 0.06, wave: "square", volume: 0.03 }],
    noises: [{ durationS: 0.04, filter: "bandpass", frequency: 4000, volume: 0.08 }],
  },
  enemyDeath: {
    tones: [{ from: 300, to: 120, durationS: 0.15, wave: "triangle", volume: 0.08 }],
  },
  build: {
    noises: [{ durationS: 0.12, filter: "lowpass", frequency: 600, volume: 0.3 }],
    tones: [
      { from: 180, to: 90, durationS: 0.12, wave: "triangle", volume: 0.25 },
      { from: 180, to: 90, durationS: 0.12, wave: "triangle", volume: 0.2, delayS: 0.14 },
    ],
  },
  sell: {
    tones: [
      { from: 1300, durationS: 0.06, wave: "square", volume: 0.04 },
      { from: 1750, durationS: 0.14, wave: "square", volume: 0.04, delayS: 0.06 },
    ],
  },
  waveHorn: {
    tones: [
      { from: 220, durationS: 0.45, wave: "triangle", volume: 0.18 },
      { from: 220, durationS: 0.45, wave: "square", volume: 0.03 },
      { from: 330, durationS: 0.6, wave: "triangle", volume: 0.18, delayS: 0.4 },
      { from: 330, durationS: 0.6, wave: "square", volume: 0.03, delayS: 0.4 },
    ],
  },
  lifeLost: {
    tones: [{ from: 220, to: 110, durationS: 0.3, wave: "square", volume: 0.06 }],
  },
  victory: {
    tones: [523, 659, 784, 1046].map((from, index) => ({
      from,
      durationS: index === 3 ? 0.5 : 0.15,
      wave: "triangle" as const,
      volume: 0.16,
      delayS: index * 0.15,
    })),
  },
  defeat: {
    tones: [392, 311, 262].map((from, index) => ({
      from,
      durationS: index === 2 ? 0.6 : 0.25,
      wave: "triangle" as const,
      volume: 0.16,
      delayS: index * 0.28,
    })),
  },
  denied: {
    tones: [{ from: 160, durationS: 0.12, wave: "square", volume: 0.05 }],
  },
  rally: {
    tones: [
      { from: 660, durationS: 0.08, wave: "triangle", volume: 0.1 },
      { from: 880, durationS: 0.12, wave: "triangle", volume: 0.1, delayS: 0.08 },
    ],
  },
};

function readStoredMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTED_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function storeMuted(muted: boolean) {
  try {
    window.localStorage.setItem(MUTED_STORAGE_KEY, String(muted));
  } catch {
    return;
  }
}

class SoundBoard {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private mutedState = readStoredMuted();
  private readonly lastPlayedAt = new Map<SoundName, number>();

  get muted(): boolean {
    return this.mutedState;
  }

  unlock() {
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.mutedState ? 0 : MASTER_VOLUME;
      this.master.connect(this.context.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.context);
    }
    if (this.context.state === "suspended") {
      void this.context.resume();
    }
  }

  toggleMuted(): boolean {
    this.mutedState = !this.mutedState;
    storeMuted(this.mutedState);
    if (this.master) {
      this.master.gain.value = this.mutedState ? 0 : MASTER_VOLUME;
    }
    return this.mutedState;
  }

  play(name: SoundName) {
    const context = this.context;
    if (!context || !this.master || this.mutedState || context.state !== "running") {
      return;
    }
    const now = performance.now();
    if (now - (this.lastPlayedAt.get(name) ?? 0) < MIN_REPEAT_MS) {
      return;
    }
    this.lastPlayedAt.set(name, now);
    const recipe = RECIPES[name];
    for (const tone of recipe.tones ?? []) {
      this.playTone(context, this.master, tone);
    }
    for (const noise of recipe.noises ?? []) {
      this.playNoise(context, this.master, noise);
    }
  }

  private playTone(context: AudioContext, output: AudioNode, spec: ToneSpec) {
    const start = context.currentTime + (spec.delayS ?? 0);
    const end = start + spec.durationS;
    const oscillator = context.createOscillator();
    oscillator.type = spec.wave;
    oscillator.frequency.setValueAtTime(spec.from, start);
    if (spec.to !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(spec.to, end);
    }
    const envelope = this.createEnvelope(context, start, end, spec.volume);
    oscillator.connect(envelope).connect(output);
    oscillator.start(start);
    oscillator.stop(end + 0.02);
  }

  private playNoise(context: AudioContext, output: AudioNode, spec: NoiseSpec) {
    if (!this.noiseBuffer) {
      return;
    }
    const start = context.currentTime + (spec.delayS ?? 0);
    const end = start + spec.durationS;
    const source = context.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = spec.filter;
    filter.frequency.value = spec.frequency;
    const envelope = this.createEnvelope(context, start, end, spec.volume);
    source.connect(filter).connect(envelope).connect(output);
    source.start(start);
    source.stop(end + 0.02);
  }

  private createEnvelope(
    context: AudioContext,
    start: number,
    end: number,
    volume: number,
  ): GainNode {
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, end);
    return envelope;
  }

  private createNoiseBuffer(context: AudioContext): AudioBuffer {
    const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = Math.random() * 2 - 1;
    }
    return buffer;
  }
}

export const soundBoard = new SoundBoard();
