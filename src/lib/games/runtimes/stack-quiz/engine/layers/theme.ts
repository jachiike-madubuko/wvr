// Adapter: the seed engine's UI helpers (label, panel, Button) read a `Theme`. A stack game
// derives one from its world layer so those helpers work unchanged.
import { Container } from 'pixi.js';
import type { Backdrop, Hero, Theme } from '../core/types';
import type { WorldLayer } from './types';

export function themeFromWorld(w: WorldLayer): Theme {
  return {
    id: w.id,
    title: w.copy.title,
    tagline: w.copy.tagline,
    meterLabel: '',
    winLine: w.copy.siteDone,
    fontFamily: w.fontFamily,
    heroTilt: false,
    colors: w.colors,
    backdrop: (wd, h) => w.drawBackdrop(wd, h) as Backdrop,
    hero: () => w.createHero() as unknown as Hero,
    destination: () => new Container(),
    pickup: () => w.drawItem('unit'),
  };
}
