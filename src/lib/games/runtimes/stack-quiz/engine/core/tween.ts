import type { Container, Ticker } from 'pixi.js';
import { app } from './app';

/** Playback speed for animations. 1 in production; tests raise it (debug hook) so deliveries finish fast. */
export const clock = { scale: 1 };

export const linear = (t: number) => t;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** Runs fn(progress 0..1) over ms. Stops silently if `owner` is destroyed. */
export function tween(owner: Container, ms: number, fn: (p: number) => void, ease = linear): Promise<void> {
  return new Promise((resolve) => {
    let elapsed = 0;
    const tick = (t: Ticker) => {
      if (owner.destroyed) {
        app.ticker.remove(tick);
        resolve();
        return;
      }
      // Real time, not deltaMS: deltaMS is capped at 100 ms (Ticker.minFPS), which stretches every
      // animation on slow devices. A 250 ms cap still absorbs a long stall in one step.
      elapsed += Math.min(t.elapsedMS, 250) * clock.scale;
      const p = ms <= 0 ? 1 : Math.min(1, elapsed / ms);
      fn(ease(p));
      if (p >= 1) {
        app.ticker.remove(tick);
        resolve();
      }
    };
    app.ticker.add(tick);
  });
}

export const wait = (owner: Container, ms: number) => tween(owner, ms, () => {});
