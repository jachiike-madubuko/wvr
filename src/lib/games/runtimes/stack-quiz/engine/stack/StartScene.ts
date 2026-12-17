import { Container, Ticker } from 'pixi.js';
import { stack, theme } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { go, Scene } from '../core/scene';
import { sfx } from '../core/sfx';
import { Button, label } from '../core/ui';
import type { Ticking } from '../layers/types';
import { exposeDebug } from './debug';
import { HookScene } from './HookScene';

/** A tap is needed before sound and speech can play, so the hook waits behind this screen. */
export class StartScene extends Scene {
  private backdrop!: Container & Ticking;
  private btn!: Container;
  private t = 0;

  onEnter(): void {
    const w = stack.world;
    this.backdrop = w.drawBackdrop(DESIGN_W, DESIGN_H);
    const title = label(w.copy.title, 96, 0xffffff, { stroke: { color: theme.colors.panelBorder, width: 10 } });
    title.scale.set(Math.min(1, 1000 / title.width));
    title.position.set(DESIGN_W / 2, 230);
    this.btn = new Button(`▶  ${w.copy.start}`, 460, 120, () => this.start(), theme.colors.button, 46);
    this.btn.position.set(DESIGN_W / 2, 450);
    this.addChild(this.backdrop, title, this.btn);
    exposeDebug('start', this, { start: () => this.start() });
  }

  private start(): void {
    go(new HookScene());
  }

  onKey(key: string): boolean {
    if (key !== 'Enter' && key !== ' ') return false;
    sfx.tap();
    this.start();
    return true;
  }

  update(t: Ticker): void {
    this.t += t.deltaMS;
    this.backdrop.tick?.(t.deltaMS);
    stack.world.tick?.(t.deltaMS);
    this.btn.scale.set(1 + Math.sin(this.t / 300) * 0.04);
  }
}
