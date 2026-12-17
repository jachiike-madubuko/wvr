import { Container, Ticker } from 'pixi.js';
import { stack, theme } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { go, Scene } from '../core/scene';
import { sfx } from '../core/sfx';
import { Button, iconButton, label } from '../core/ui';
import type { HeroView, Ticking } from '../layers/types';
import { BuildScene } from './BuildScene';
import { exposeDebug } from './debug';
import { HookScene } from './HookScene';
import { BlockMapScene } from './BlockMapScene';
import { TaskScene } from './TaskScene';

export class StackTitleScene extends Scene {
  private backdrop!: Container & Ticking;
  private hero!: HeroView;

  onEnter(): void {
    const w = stack.world;
    this.backdrop = w.drawBackdrop(DESIGN_W, DESIGN_H);
    const title = label(w.copy.title, 92, 0xffffff, { stroke: { color: theme.colors.panelBorder, width: 10 } });
    title.scale.set(Math.min(1, 1000 / title.width));
    title.position.set(DESIGN_W / 2, 110);
    const tag = label(w.copy.tagline, 38, theme.colors.accent2, { stroke: { color: theme.colors.panel, width: 8 } });
    tag.position.set(DESIGN_W / 2, 190);

    this.hero = w.createHero();
    this.hero.position.set(DESIGN_W / 2 - 260, w.groundY);
    void this.hero.wave();

    const play = new Button('Play', 320, 110, () => this.play(), theme.colors.good, 52);
    play.position.set(DESIGN_W / 2 + 120, 420);
    const free = new Button('Free build', 260, 80, () => this.freeBuild(), theme.colors.button, 32);
    free.position.set(DESIGN_W / 2 + 120, 535);
    free.visible = stack.mode !== 'sandbox';
    const again = new Button('Watch intro', 260, 70, () => go(new HookScene()), 0x445069, 30);
    again.position.set(DESIGN_W / 2 + 120, free.visible ? 635 : 540);
    again.visible = w.hasHook !== false;
    const mute = iconButton(sfx.muted ? '🔇' : '🔊', () => {
      sfx.toggleMute();
      go(new StackTitleScene());
    }, 40);
    mute.position.set(DESIGN_W - 70, 70);
    this.addChild(this.backdrop, title, tag, this.hero, play, free, again, mute);
    exposeDebug('title', this, { play: () => this.play(), freeBuild: () => this.freeBuild(), mode: stack.mode });
  }

  /** Stage 01: sandbox. Stage 02: calibration tasks. Stage 03: the standard's block map. */
  private play(): void {
    go(stack.mode === 'sandbox' ? new BuildScene() : stack.mode === 'shell' ? new TaskScene() : new BlockMapScene());
  }

  private freeBuild(): void {
    go(new BuildScene());
  }

  onKey(key: string): boolean {
    if (key !== 'Enter' && key !== ' ') return false;
    sfx.tap();
    this.play();
    return true;
  }

  update(t: Ticker): void {
    this.backdrop.tick?.(t.deltaMS);
    this.hero.tick?.(t.deltaMS);
  }
}
