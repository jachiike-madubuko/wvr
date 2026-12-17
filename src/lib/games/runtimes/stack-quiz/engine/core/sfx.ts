// Tiny WebAudio synth. No audio files needed. Nothing is created until the first sound plays.
import { storage } from './storage';

let ctx: AudioContext | null = null;
let muted: boolean | null = null;
const isMuted = () => (muted ??= storage.getItem('wvr:muted') === '1');

function ac(): AudioContext | null {
  if (isMuted()) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.12, delay = 0, slideTo?: number) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export const sfx = {
  get muted() {
    return isMuted();
  },
  toggleMute(): boolean {
    muted = !isMuted();
    storage.setItem('wvr:muted', muted ? '1' : '0');
    return muted;
  },
  /** Stop making sound without discarding the context (block went inactive). */
  suspend(): void {
    if (ctx && ctx.state === 'running') void ctx.suspend();
  },
  /** Release the audio device and forget cached state (block destroyed). */
  dispose(): void {
    const c = ctx;
    ctx = null;
    muted = null;
    if (c && c.state !== 'closed') void c.close();
  },
  tap: () => tone(520, 0.08, 'triangle', 0.08),
  pop: () => tone(700, 0.09, 'sine', 0.1, 0, 980),
  /** A part lands in the loading bay: two quick rising notes. */
  ding() {
    tone(880, 0.1, 'triangle', 0.1);
    tone(1175, 0.16, 'triangle', 0.1, 0.07);
  },
  whoosh: () => tone(300, 0.35, 'sawtooth', 0.04, 0, 900),
  thud: () => tone(110, 0.18, 'triangle', 0.14, 0, 70),
  correct() {
    [523, 659, 784].forEach((f, i) => tone(f, 0.18, 'triangle', 0.14, i * 0.08));
  },
  wrong() {
    tone(260, 0.22, 'sine', 0.12, 0, 190);
  },
  star(i: number) {
    tone(660 + i * 110, 0.25, 'triangle', 0.14);
  },
  launch() {
    tone(120, 1.4, 'sawtooth', 0.06, 0, 700);
  },
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.14, i * 0.12));
  },
};
