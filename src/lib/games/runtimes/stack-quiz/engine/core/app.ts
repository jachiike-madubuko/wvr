import type { Application } from 'pixi.js';
import { Container } from 'pixi.js';
import { DESIGN_H, DESIGN_W } from './constants';

/** The live renderer and the scene root. Bound by mountBlock, cleared on destroy. */
export let app: Application = undefined as unknown as Application;
export let root: Container = undefined as unknown as Container;

export function bindApp(a: Application): void {
  app = a;
  root = new Container();
  a.stage.addChild(root);
  const fit = () => {
    const s = Math.min(a.screen.width / DESIGN_W, a.screen.height / DESIGN_H);
    root.scale.set(s);
    root.position.set((a.screen.width - DESIGN_W * s) / 2, (a.screen.height - DESIGN_H * s) / 2);
  };
  a.renderer.on('resize', fit);
  fit();
}

export function unbindApp(): void {
  app = undefined as unknown as Application;
  root = undefined as unknown as Container;
}
