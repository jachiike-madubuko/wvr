import { Container, FillGradient, Graphics, Text } from 'pixi.js';
import { sfx } from '../core/sfx';
import { easeInOutCubic, easeOutBack, easeOutCubic, linear, tween, wait } from '../core/tween';
import type { Kit } from './types';

/** The runtime toolkit handed to every layer factory. Font comes from the world once it is known. */
export function makeKit(fontFamily = 'Fredoka'): Kit {
  return {
    Container,
    FillGradient,
    Graphics,
    Text,
    tween,
    wait,
    ease: { linear, outCubic: easeOutCubic, inOutCubic: easeInOutCubic, outBack: easeOutBack },
    label(text, size, fill = 0xffffff, extra = {}) {
      const t = new Text({
        text,
        style: { fontFamily: `${fontFamily}, 'Trebuchet MS', system-ui, sans-serif`, fontSize: size, fontWeight: '700', fill, align: 'center', ...extra },
      });
      t.anchor.set(0.5);
      return t;
    },
    sfx: { tap: sfx.tap, pop: sfx.pop, whoosh: sfx.whoosh, correct: sfx.correct, fanfare: sfx.fanfare, thud: sfx.thud },
  };
}
