// Neutral layers used when game.json leaves a layer null, so every stage is playable.
import type { GradeLayer, HeroView, Kit, SiteSpec, SiteView, WorldLayer } from './types';

export const defaultGrade: GradeLayer = {
  id: 'default',
  targetPx: 120,
  hitPadPx: 16,
  textPx: 30,
  maxWords: 8,
  readAloud: 'button',
  hintAfterMisses: 1,
  showAfterMisses: 2,
  tasksPerBlock: 6,
  concreteMax: 20,
  guessInput: 'dial',
};

export function defaultWorld(kit: Kit): WorldLayer {
  const { Container, Graphics, tween, ease } = kit;

  function createHero(): HeroView {
    const h = new Container() as unknown as HeroView;
    let walkId = 0;
    h.addChild(new Graphics().circle(0, -60, 50).fill(0xdddddd).stroke({ width: 4, color: 0x888888 }));
    const hand = new Container();
    hand.position.set(0, -140);
    h.addChild(hand);
    Object.assign(h, {
      hand,
      walkTo: (x: number, y: number) => {
        const id = ++walkId;
        const sx = h.x, sy = h.y;
        return tween(h, Math.max(200, Math.hypot(x - sx, y - sy) * 2), (p) => id === walkId && h.position.set(sx + (x - sx) * p, sy + (y - sy) * p), ease.inOutCubic);
      },
      reach: () => tween(h, 200, (p) => h.scale.set(1, 1 - Math.sin(p * Math.PI) * 0.1)),
      setCarrying: () => {},
      celebrate: () => tween(h, 500, (p) => (h.y -= Math.sin(p * Math.PI * 2) * 3)),
      think: () => kit.wait(h, 300),
      wave: () => kit.wait(h, 300),
    });
    return h;
  }

  const sites: SiteSpec[] = [
    { id: 'stack', name: 'Stack', itemKind: 'unit', slots: 8 },
    { id: 'big', name: 'Big Stack', itemKind: 'unit', slots: 20, bundleSlots: 9, role: 'story' },
  ];

  function createSite(spec: SiteSpec): SiteView {
    const s = new Container() as unknown as SiteView;
    s.addChild(new Graphics().rect(-170, -10, 340, 20).fill(0x777777));
    Object.assign(s, {
      spec,
      slotPlace: (i: number, kind?: 'unit' | 'bundle') => (kind === 'bundle' ? { x: -150, y: -50 - i * 40, scale: 0.4 } : { x: -80 + (i % 5) * 50, y: -40 - Math.floor(i / 5) * 60, scale: 0.5 }),
      setFilled: () => {},
      complete: () => kit.wait(s, 300),
    });
    return s;
  }

  return {
    id: 'default',
    nouns: { items: { unit: { one: 'block', many: 'blocks' }, bundle: { one: 'box', many: 'boxes' } }, hero: 'Bot', friend: 'Pal', helper: 'Bot', place: 'the stack' },
    story: {
      // Plain words for any theme: blocks, one stack, one builder.
      write(sh, _rng) {
        const { a, b, c = 0 } = sh.numbers;
        const n = (k: number) => `${k} ${k === 1 ? 'block' : 'blocks'}`;
        switch (sh.act) {
          case 'join':
            return sh.exact
              ? { story: `The stack has ${n(a)}. Bot adds all ${b}. How many are in the stack now?`, hint: `Add ${b}, then count them all.` }
              : { story: `The stack has ${n(a)}. Bot adds ${b} more. How many are in the stack now?`, hint: `Add ${b}, then count them all.` };
          case 'separate':
            return { story: `The stack has ${n(a)}. Bot takes ${b} away. How many are left?`, hint: `Take ${b} away, then count what is left.` };
          case 'fill':
            return { story: `The stack has ${n(a)}. It needs ${b}. How many more does Bot add?`, hint: `Add blocks until the stack shows ${b}.` };
          case 'compare':
            return { story: `Bot has ${n(a)}. Pal has ${n(b)}. How many ${sh.problemType === 'compare-fewer' ? 'fewer does Pal' : 'more does Bot'} have?`, hint: 'Line them up. Count the extra ones.' };
          case 'join-separate':
            return { story: `The stack has ${n(a)}. Bot adds ${b}, then takes away ${c}. How many are left?`, hint: `First add ${b}. Then take away ${c}.` };
          default:
            throw new Error(`default world has no words for act "${sh.act}"`);
        }
      },
    },
    siteFor: () => sites[1],
    fontFamily: 'Fredoka',
    colors: { bg: 0x222733, panel: 0x2e3442, panelBorder: 0x8892a6, text: 0xffffff, accent: 0x8892a6, accent2: 0xffd23f, good: 0x2ec4b6, button: 0x5c7cff },
    copy: { title: 'Builder', tagline: 'Drag parts to build', start: 'Tap to start', sandboxPrompt: 'Drag parts to build!', siteDone: 'Built!', celebrate: ['Nice!'] },
    groundY: 600,
    drawBackdrop(w, h) {
      const c = new Container();
      c.addChild(new Graphics().rect(0, 0, w, h).fill(0x222733), new Graphics().rect(0, 600, w, h - 600).fill(0x333a48));
      return c;
    },
    createHero,
    itemKinds: ['unit', 'bundle'],
    drawItem(kind) {
      const c = new Container();
      c.addChild(kind === 'bundle' ? new Graphics().rect(-45, -45, 90, 90).fill(0xb08a4a) : new Graphics().rect(-35, -35, 70, 70).fill(0x8fb3ff));
      return c;
    },
    drawDepot() {
      const c = new Container();
      c.addChild(new Graphics().roundRect(-240, -150, 480, 300, 24).fill({ color: 0x000000, alpha: 0.2 }));
      return c;
    },
    sites,
    createSite,
    async playHook(ctx) {
      ctx.caption(this.copy.title);
      await kit.wait(ctx.stage, 1500);
    },
  };
}
