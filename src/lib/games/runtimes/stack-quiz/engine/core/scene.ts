import { Container, Ticker } from 'pixi.js';
import { app, root } from './app';

export abstract class Scene extends Container {
  onEnter(): void {}
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  update(_t: Ticker): void {}
  /** Return true if the key was used (the block then stops it reaching the host). Never claim Escape or Tab. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onKey(_key: string): boolean {
    return false;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onKeyUp(_key: string): boolean {
    return false;
  }
  /** The block stopped being active. Cancel anything held (drags, pressed keys). */
  onInactive(): void {}
}

let current: Scene | null = null;

export function initScenes(): void {
  current = null;
  app.ticker.add((t) => current?.update(t));
}

export function dispatchInactive(): void {
  current?.onInactive();
}

export function dispatchKey(key: string): boolean {
  return current?.onKey(key) ?? false;
}

export function dispatchKeyUp(key: string): boolean {
  return current?.onKeyUp(key) ?? false;
}

export function resetScenes(): void {
  current = null;
}

export function go(next: Scene): void {
  const old = current;
  current = next;
  root.addChild(next);
  next.onEnter();
  // Destroy next tick so we never destroy the object whose tap handler is running.
  if (old) app.ticker.addOnce(() => old.destroy({ children: true }));
}
