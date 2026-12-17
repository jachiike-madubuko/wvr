import { Container, Ticker } from 'pixi.js';
import { Scene, go } from '../core/scene';
import { getStars } from '../core/save';
import { sfx } from '../core/sfx';
import { easeOutBack, tween, wait } from '../core/tween';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import type { Backdrop } from '../core/types';
import { iconButton, label, panel, starShape } from '../core/ui';
import { levels, theme } from '../block/pack';
import { playSceneFor } from './play';

export class TitleScene extends Scene {
  private backdrop!: Backdrop;
  private planets: Container[] = [];
  private t = 0;

  onEnter(): void {
    this.backdrop = theme.backdrop(DESIGN_W, DESIGN_H);
    this.addChild(this.backdrop);

    const title = label(theme.title, 96, 0xffffff, { stroke: { color: theme.colors.panelBorder, width: 10 } });
    title.scale.set(Math.min(1, 940 / title.width));
    title.position.set(DESIGN_W / 2, 105);
    const tag = label(theme.tagline, 38, theme.colors.accent2, { stroke: { color: theme.colors.panel, width: 8 } });
    tag.position.set(DESIGN_W / 2, 185);
    this.addChild(title, tag);

    const cw = 330;
    const gap = 40;
    const x0 = DESIGN_W / 2 - ((levels.length - 1) * (cw + gap)) / 2;
    levels.forEach((lvl, i) => {
      const card = new Container();
      card.position.set(x0 + i * (cw + gap), 460);
      card.addChild(panel(cw, 420));

      const planet = theme.destination(i, 80);
      planet.y = -95;
      this.planets.push(planet);

      const name = label(lvl.name, 46);
      name.y = 20;
      const blurb = label(lvl.blurb, 28, 0xcfd8ff, { wordWrap: true, wordWrapWidth: cw - 40 });
      blurb.y = 78;
      card.addChild(planet, name, blurb);

      const earned = getStars(lvl.id);
      for (let s = 0; s < 3; s++) {
        const st = starShape(24, s < earned);
        st.position.set((s - 1) * 62, 160);
        card.addChild(st);
      }

      card.eventMode = 'static';
      card.cursor = 'pointer';
      card.accessible = true;
      card.accessibleTitle = `${lvl.name}. ${lvl.blurb}`;
      card.on('pointerover', () => card.scale.set(1.04));
      card.on('pointerout', () => card.scale.set(1));
      card.on('pointertap', () => {
        sfx.tap();
        go(playSceneFor(i));
      });

      card.scale.set(0);
      this.addChild(card);
      void wait(this, i * 120).then(() => tween(this, 450, (p) => card.scale.set(p), easeOutBack));
    });

    const mute = iconButton(sfx.muted ? '🔇' : '🔊', () => {
      sfx.toggleMute();
      go(new TitleScene());
    }, 40);
    mute.position.set(DESIGN_W - 70, 70);
    this.addChild(mute);
  }

  onKey(key: string): boolean {
    const i = Number(key) - 1;
    if (Number.isInteger(i) && i >= 0 && i < levels.length) {
      sfx.tap();
      go(playSceneFor(i));
      return true;
    }
    return false;
  }

  update(t: Ticker): void {
    this.t += t.deltaMS;
    this.backdrop.tick?.(t.deltaMS);
    this.planets.forEach((p, i) => (p.y = -95 + Math.sin(this.t / 700 + i) * 8));
  }
}
