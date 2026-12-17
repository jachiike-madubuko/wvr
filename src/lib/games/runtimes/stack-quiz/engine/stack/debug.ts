import type { Container } from 'pixi.js';
import { root } from '../core/app';
import { host } from '../core/host';
import { clock } from '../core/tween';

type Api = Record<string, unknown>;
type W = { __stack?: Api & { scene: string; owner: Container } };

/** Test hook, exposed only when the host passes debug: true (B-21). Cleared when `owner` goes away. */
export function exposeDebug(name: string, owner: Container, api: Api = {}): void {
  if (!host.debug) return;
  const w = window as unknown as W;
  w.__stack = {
    scene: name,
    owner,
    /** Speed up animations (tests only; reset when the block is destroyed). */
    speed: (n: number) => void (clock.scale = n),
    /** Design-space point → client (CSS px) point, for driving the pointer in tests. */
    toClient(x: number, y: number) {
      const p = root.toGlobal({ x, y });
      const r = document.querySelector('canvas')!.getBoundingClientRect();
      return { x: r.left + p.x, y: r.top + p.y };
    },
    ...api,
  };
  owner.once('destroyed', () => {
    if (w.__stack?.owner === owner) delete w.__stack;
  });
}
