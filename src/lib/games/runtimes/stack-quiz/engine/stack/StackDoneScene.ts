import { Container, Graphics, Ticker } from 'pixi.js';
import { stack, theme } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { go, Scene } from '../core/scene';
import { sfx } from '../core/sfx';
import { Button, label, panel, starShape } from '../core/ui';
import type { Block, HeroView, Ticking } from '../layers/types';
import type { RoundResult } from '../mechanics/guessVerify';
import { loadProgress } from '../progress/store';
import { tween } from '../core/tween';
import { BlockMapScene } from './BlockMapScene';
import { exposeDebug } from './debug';
import { StackTitleScene } from './StackTitleScene';
import { student, TaskScene } from './TaskScene';

/** End of a block. Progress only goes up: one check mark per finished task, a star if mastered, no score. */
export class StackDoneScene extends Scene {
  private backdrop!: Container & Ticking;
  private hero!: HeroView;
  constructor(private readonly log: RoundResult[], private readonly block: Block | null = null, private readonly mastered = false) {
    super();
  }

  onEnter(): void {
    const w = stack.world;
    this.backdrop = w.drawBackdrop(DESIGN_W, DESIGN_H);
    const card = new Container();
    card.position.set(DESIGN_W / 2 + 150, 300);
    card.addChild(panel(640, 400));
    const title = label(this.block ? `${this.block.title}: done!` : 'All builds checked!', 50, theme.colors.accent2);
    title.y = -140;
    const marks = new Graphics();
    this.log.forEach((_, i) => {
      const x = (i - (this.log.length - 1) / 2) * 76;
      marks.circle(x, -50, 30).fill(theme.colors.good).moveTo(x - 13, -50).lineTo(x - 3, -38).lineTo(x + 15, -62).stroke({ width: 7, color: 0xffffff });
    });
    card.addChild(title, marks);
    if (this.mastered) {
      const star = starShape(30, true);
      star.position.set(-150, 30);
      const t = label('Star block!', 34, 0xffffff);
      t.position.set(10, 30);
      card.addChild(star, t);
    }
    const again = new Button('Play again', 250, 110, () => go(new TaskScene(this.block)), theme.colors.button, 38);
    again.position.set(-160, 120);
    const next = this.block
      ? new Button('Blocks', 250, 110, () => go(new BlockMapScene()), theme.colors.good, 40)
      : new Button('Home', 250, 110, () => go(new StackTitleScene()), theme.colors.good, 40);
    next.position.set(150, 120);
    card.addChild(again, next);
    this.hero = w.createHero();
    this.hero.position.set(150, w.groundY);
    this.addChild(this.backdrop, this.hero);
    // The world's beacon (if it has one) warms up with every finished block: the whole game's progress at a glance.
    if (w.drawBeacon && stack.standard) {
      const total = stack.standard.blocks.length;
      const done = this.block ? Math.min(total, loadProgress(stack.slug, student()).done.length) : 0;
      const beacon = w.drawBeacon(Math.max(0, done - 1) / total);
      beacon.position.set(385, w.groundY);
      beacon.scale.set(0.85);
      this.addChild(beacon);
      void tween(beacon, 1600, (p) => beacon.setLit((Math.max(0, done - 1) + p) / total));
    }
    this.addChild(card);
    sfx.fanfare();
    void this.hero.celebrate();
    exposeDebug('done', this, { log: () => this.log, mastered: this.mastered, blocks: () => go(new BlockMapScene()) });
  }

  update(t: Ticker): void {
    this.backdrop.tick?.(t.deltaMS);
    this.hero.tick?.(t.deltaMS);
  }
}
