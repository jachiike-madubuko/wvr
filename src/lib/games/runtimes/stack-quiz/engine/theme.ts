// REPLACE per game (stage 03). This default is a plain, working placeholder theme.
import { Container, Graphics } from 'pixi.js';
import type { Backdrop, Hero, Theme } from './core/types';

const orbColors = [0x2ec4b6, 0xff5d8f, 0xffb703];

export const theme: Theme = {
  id: 'template-game',
  title: 'Template Game',
  tagline: 'Tap the right answer!',
  meterLabel: 'Progress',
  winLine: 'You did it!',
  fontFamily: 'Fredoka',
  colors: {
    bg: 0x14213d,
    panel: 0x1d2d50,
    panelBorder: 0x5c7cff,
    text: 0xffffff,
    accent: 0x5c7cff,
    accent2: 0xffd23f,
    good: 0x2ec4b6,
    button: 0x5c7cff,
  },
  backdrop(w, h) {
    const c = new Container() as Backdrop;
    c.addChild(new Graphics().rect(0, 0, w, h).fill(0x14213d));
    return c;
  },
  hero() {
    const h = new Container() as Hero;
    h.addChild(new Graphics().roundRect(-40, -60, 80, 120, 20).fill(0xffffff));
    return h;
  },
  destination(i, r) {
    const c = new Container();
    c.addChild(new Graphics().circle(0, 0, r).fill(orbColors[i % 3]));
    return c;
  },
  pickup(r, seed) {
    const c = new Container();
    c.addChild(new Graphics().circle(0, 0, r).fill(orbColors[seed % 3]).stroke({ width: 5, color: 0xffffff, alpha: 0.7 }));
    return c;
  },
};
