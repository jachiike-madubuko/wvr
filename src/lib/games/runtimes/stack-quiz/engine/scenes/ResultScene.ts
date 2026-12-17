import { Ticker } from 'pixi.js';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { go, Scene } from '../core/scene';
import { sfx } from '../core/sfx';
import { easeOutBack, tween, wait } from '../core/tween';
import type { Backdrop } from '../core/types';
import { Button, label, panel, starShape } from '../core/ui';
import { levels, theme } from '../block/pack';
import { playSceneFor } from './play';
import { TitleScene } from './TitleScene';

export class ResultScene extends Scene {
  private backdrop!: Backdrop;

  constructor(private levelIndex: number, private stars: number) {
    super();
  }

  onEnter(): void {
    this.backdrop = theme.backdrop(DESIGN_W, DESIGN_H);
    this.addChild(this.backdrop);

    const box = panel(880, 560, 48);
    box.position.set(DESIGN_W / 2, DESIGN_H / 2);
    const head = label(theme.winLine, 76);
    head.position.set(DESIGN_W / 2, 190);
    const sub = label(levels[this.levelIndex].name, 40, theme.colors.accent2);
    sub.position.set(DESIGN_W / 2, 262);
    this.addChild(box, head, sub);

    sfx.fanfare();
    for (let i = 0; i < 3; i++) {
      const st = starShape(62, i < this.stars);
      st.position.set(DESIGN_W / 2 + (i - 1) * 170, 380);
      st.scale.set(0);
      this.addChild(st);
      void wait(this, 300 + i * 320).then(() => {
        if (i < this.stars) sfx.star(i);
        return tween(this, 420, (v) => st.scale.set(v), easeOutBack);
      });
    }

    const hasNext = this.levelIndex + 1 < levels.length;
    const buttons: Button[] = [];
    if (hasNext) buttons.push(new Button('Next ▶', 250, 96, () => go(playSceneFor(this.levelIndex + 1)), theme.colors.good));
    buttons.push(new Button('Again ↻', 250, 96, () => go(playSceneFor(this.levelIndex))));
    buttons.push(new Button('Home', 250, 96, () => go(new TitleScene())));
    const gap = 30;
    const total = buttons.length * 250 + (buttons.length - 1) * gap;
    buttons.forEach((b, i) => {
      b.position.set(DESIGN_W / 2 - total / 2 + 125 + i * (250 + gap), 540);
      this.addChild(b);
    });
  }

  onKey(key: string): boolean {
    if (key !== 'Enter') return false;
    const hasNext = this.levelIndex + 1 < levels.length;
    go(hasNext ? playSceneFor(this.levelIndex + 1) : new TitleScene());
    return true;
  }

  update(t: Ticker): void {
    this.backdrop.tick?.(t.deltaMS);
  }
}
