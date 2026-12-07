import type { MythAudioEngine, MythSoundKind } from "./types";

const PENTATONIC = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

function getAudioContextClass(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

/**
 * Web Audio API 기반 절차적 사운드 엔진.
 * 외부 대용량 오디오 파일 없이 바다·바람·폭포 환경음과
 * 타격·분리·호명·결말 효과음을 합성합니다.
 */
export function createMythAudioEngine(kind: MythSoundKind, initialMuted = false): MythAudioEngine {
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let ambientFilter: BiquadFilterNode | null = null;
  let ambientGain: GainNode | null = null;
  let noiseSource: AudioBufferSourceNode | null = null;
  let lfo: OscillatorNode | null = null;
  let muted = initialMuted;
  let calmness = 0;
  let lastDragTick = 0;
  let disposed = false;

  function ensureStarted() {
    if (disposed || ctx) return;
    const AudioCtx = getAudioContextClass();
    if (!AudioCtx) return;
    try {
      ctx = new AudioCtx();
    } catch {
      return;
    }

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.85;
    masterGain.connect(ctx.destination);

    // 3초 핑크 노이즈 버퍼로 부드러운 자연 환경음 생성
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.08) * 1.4));
    }

    noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    ambientFilter = ctx.createBiquadFilter();
    ambientFilter.type = kind === "wind" ? "bandpass" : "lowpass";
    ambientFilter.frequency.value = kind === "waterfall" ? 1280 : kind === "sea" ? 560 : 540;
    ambientFilter.Q.value = kind === "wind" ? 2.1 : 0.65;

    ambientGain = ctx.createGain();
    ambientGain.gain.value = kind === "waterfall" ? 0.14 : kind === "sea" ? 0.16 : 0.12;

    lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = kind === "sea" ? 0.14 : kind === "wind" ? 0.22 : 0.08;
    lfoGain.gain.value = kind === "sea" ? 0.055 : kind === "wind" ? 0.045 : 0.02;
    lfo.connect(lfoGain).connect(ambientGain.gain);

    noiseSource.connect(ambientFilter).connect(ambientGain).connect(masterGain);
    noiseSource.start();
    lfo.start();
    applyCalmness();
  }

  function applyCalmness() {
    if (!ctx || !ambientFilter || !ambientGain) return;
    const now = ctx.currentTime;
    const c = Math.max(0, Math.min(1, calmness));
    if (kind === "sea") {
      ambientFilter.frequency.setTargetAtTime(680 - c * 320, now, 0.35);
      ambientGain.gain.setTargetAtTime(0.18 - c * 0.08, now, 0.35);
    } else if (kind === "wind") {
      ambientFilter.frequency.setTargetAtTime(620 - c * 240, now, 0.35);
      ambientGain.gain.setTargetAtTime(0.14 - c * 0.06, now, 0.35);
    } else {
      ambientFilter.frequency.setTargetAtTime(1280 - c * 220, now, 0.35);
    }
  }

  function ready(): { c: AudioContext; out: GainNode } | null {
    if (disposed || muted) return null;
    ensureStarted();
    if (!ctx || !masterGain) return null;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    return { c: ctx, out: masterGain };
  }

  return {
    get muted() {
      return muted;
    },
    setMuted(next: boolean) {
      muted = next;
      if (!muted) ensureStarted();
      if (ctx && masterGain) {
        if (!muted && ctx.state === "suspended") void ctx.resume();
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, ctx.currentTime, 0.05);
      }
    },
    unlock() {
      if (!muted) {
        ensureStarted();
        if (ctx && ctx.state === "suspended") void ctx.resume();
      }
    },
    setCalmness(value: number) {
      calmness = value;
      applyCalmness();
    },
    playNeigh(step: number) {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const now = c.currentTime;
      const base = 360 + step * 55;
      const osc = c.createOscillator();
      const overtone = c.createOscillator();
      const vib = c.createOscillator();
      const vibGain = c.createGain();
      const env = c.createGain();

      osc.type = "triangle";
      overtone.type = "sine";
      osc.frequency.setValueAtTime(base * 0.82, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(base * 1.08, now + 0.52);

      overtone.frequency.setValueAtTime(base * 1.64, now);
      overtone.frequency.exponentialRampToValueAtTime(base * 2.95, now + 0.16);
      overtone.frequency.exponentialRampToValueAtTime(base * 2.15, now + 0.52);

      vib.frequency.value = 11;
      vibGain.gain.value = 14;
      vib.connect(vibGain).connect(osc.frequency);

      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.11, now + 0.06);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

      osc.connect(env);
      overtone.connect(env);
      env.connect(out);
      osc.start(now);
      overtone.start(now);
      vib.start(now);
      osc.stop(now + 0.6);
      overtone.stop(now + 0.6);
      vib.stop(now + 0.6);
    },
    playThunder() {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const now = c.currentTime;
      const len = Math.floor(c.sampleRate * 0.7);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.exponentialRampToValueAtTime(75, now + 0.65);
      const env = c.createGain();
      env.gain.setValueAtTime(0.24, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      src.connect(filter).connect(env).connect(out);
      src.start(now);
    },
    playShatter(layer: number) {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const now = c.currentTime;
      const note = PENTATONIC[(layer + 1) % PENTATONIC.length];

      // 묵직한 저음 타격감
      const sub = c.createOscillator();
      const subEnv = c.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(155, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.26);
      subEnv.gain.setValueAtTime(0.22, now);
      subEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      sub.connect(subEnv).connect(out);
      sub.start(now);
      sub.stop(now + 0.3);

      // 맑은 옥/유리 공명 파쇄 화음
      [note, note * 1.5, note * 2].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const env = c.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.025);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + 0.38 + idx * 0.04);
        env.gain.setValueAtTime(0.09 / (idx + 1), now + idx * 0.025);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.45 + idx * 0.06);
        osc.connect(env).connect(out);
        osc.start(now + idx * 0.025);
        osc.stop(now + 0.52 + idx * 0.06);
      });
    },
    playMiss() {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const env = c.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.16);
      env.gain.setValueAtTime(0.08, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(env).connect(out);
      osc.start(now);
      osc.stop(now + 0.2);
    },
    playDragTick(progress: number) {
      const r = ready();
      if (!r) return;
      const nowMs = performance.now();
      if (nowMs - lastDragTick < 110) return;
      lastDragTick = nowMs;
      const { c, out } = r;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const env = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320 + progress * 280, now);
      env.gain.setValueAtTime(0.035, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(env).connect(out);
      osc.start(now);
      osc.stop(now + 0.1);
    },
    playPetrify(index: number) {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const env = c.createGain();
      osc.type = "triangle";
      const f = 145 - Math.min(index, 8) * 6;
      osc.frequency.setValueAtTime(f * 1.3, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.22);
      env.gain.setValueAtTime(0.11, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(env).connect(out);
      osc.start(now);
      osc.stop(now + 0.28);
    },
    playLockOn() {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const now = c.currentTime;
      [523.25, 659.25].forEach((freq, i) => {
        const osc = c.createOscillator();
        const env = c.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.05);
        env.gain.setValueAtTime(0.075, now + i * 0.05);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.25 + i * 0.05);
        osc.connect(env).connect(out);
        osc.start(now + i * 0.05);
        osc.stop(now + 0.28 + i * 0.05);
      });
    },
    playShoutWave() {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const now = c.currentTime;
      [293.66, 440, 587.33, 880].forEach((freq, idx) => {
        const osc = c.createOscillator();
        const env = c.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq * 0.94, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.02, now + 0.24);
        env.gain.setValueAtTime(0.001, now);
        env.gain.linearRampToValueAtTime(0.1 / (idx * 0.55 + 1), now + 0.04);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        osc.connect(env).connect(out);
        osc.start(now);
        osc.stop(now + 1.0);
      });
    },
    playCinematicChord() {
      const r = ready();
      if (!r) return;
      const { c, out } = r;
      const now = c.currentTime;
      [293.66, 392.0, 440.0, 587.33, 783.99].forEach((freq, i) => {
        const osc = c.createOscillator();
        const env = c.createGain();
        const start = now + i * 0.11;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        env.gain.setValueAtTime(0.001, start);
        env.gain.linearRampToValueAtTime(0.065, start + 0.04);
        env.gain.exponentialRampToValueAtTime(0.001, start + 1.35);
        osc.connect(env).connect(out);
        osc.start(start);
        osc.stop(start + 1.4);
      });
    },
    dispose() {
      disposed = true;
      try {
        noiseSource?.stop();
        lfo?.stop();
      } catch {
        // already stopped
      }
      if (ctx) {
        void ctx.close();
        ctx = null;
      }
    },
  };
}
