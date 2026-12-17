// World layer: beaver-dam. Animals equivalent to station-luna-math:
// Bucky the Beaver moves cedar logs and 10-log rafts onto a sunlit river dam using `crane-move`.
import type {
  CarrierView,
  Container,
  CraneArt,
  Graphics,
  HeroView,
  HookContext,
  Kit,
  SiteSpec,
  SiteView,
  StoryKit,
  WorldLayer,
} from '../../../engine/layers/types';

const C = {
  skyTop: 0x288be0,
  skyMid: 0x8ad8ff,
  skyBot: 0xdef7d5,
  sun: 0xffe57f,
  pineBack: 0x2e6f40,
  pineFront: 0x1e522d,
  meadow: 0x4f772d,
  earth: 0x8d6e53,
  riverTop: 0x2685c7,
  riverBot: 0x175a8c,
  foam: 0xdff6ff,
  bark: 0x6b4423,
  barkLite: 0x8c5b32,
  woodCut: 0xf4d3a1,
  fur: 0x8d522b,
  furLite: 0xb56d3d,
  cream: 0xfdf3e3,
  ink: 0x13261b,
  panel: 0x163326,
  panelBorder: 0x48e29a,
  rope: 0xf5b400,
  acorn: 0xf5b400,
  gold: 0xffd23f,
  green: 0x3ddc97,
  cyan: 0x5be3ff,
};

function shade(c: number, f: number): number {
  const ch = (s: number) => Math.max(0, Math.min(255, Math.round(((c >> s) & 255) * f)));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

function box(g: Graphics, x: number, y: number, w: number, h: number, color: number, d = 12): Graphics {
  g.poly([x, y, x + d, y - d, x + w + d, y - d, x + w, y]).fill(shade(color, 1.2));
  g.poly([x + w, y, x + w + d, y - d, x + w + d, y + h - d, x + w, y + h]).fill(shade(color, 0.72));
  g.rect(x, y, w, h).fill(color);
  g.rect(x, y, w, h).stroke({ width: 2, color: shade(color, 0.55), alpha: 0.55 });
  return g;
}

export default function beaverDam(kit: Kit): WorldLayer {
  const { Container, FillGradient, Graphics, tween, ease, sfx } = kit;

  function sky(w: number, h: number) {
    const c = new Container();
    const skyGrad = new FillGradient({
      end: { x: 0, y: 1 },
      colorStops: [
        { offset: 0, color: C.skyTop },
        { offset: 0.6, color: C.skyMid },
        { offset: 1, color: C.skyBot },
      ],
    });
    const sunGlow = new FillGradient({
      type: 'radial',
      center: { x: 0.5, y: 0.5 },
      innerRadius: 0.1,
      outerCenter: { x: 0.5, y: 0.5 },
      outerRadius: 0.5,
      colorStops: [
        { offset: 0, color: C.sun },
        { offset: 1, color: C.skyMid },
      ],
    });

    const g = new Graphics().rect(0, 0, w, h).fill(skyGrad);
    g.circle(185, 118, 86).fill({ fill: sunGlow, alpha: 0.55 });
    g.circle(185, 118, 42).fill(C.sun);

    for (const [cx, cy] of [[440, 105], [820, 92], [1090, 138]]) {
      g.circle(cx, cy, 34).fill({ color: 0xffffff, alpha: 0.9 });
      g.circle(cx - 28, cy + 8, 24).fill({ color: 0xffffff, alpha: 0.85 });
      g.circle(cx + 30, cy + 10, 24).fill({ color: 0xffffff, alpha: 0.85 });
    }

    // Layered pine ridges
    g.poly([0, 600, 0, 420, 260, 385, 560, 430, 860, 380, 1140, 415, w, 395, w, 600]).fill(C.pineBack);
    g.poly([0, 600, 0, 470, 240, 450, 520, 488, 780, 452, 1060, 482, w, 455, w, 600]).fill(C.pineFront);

    // Pine trees along the valley
    for (const [tx, ty, sc] of [[90, 465, 1], [195, 455, 0.85], [575, 472, 0.9], [720, 460, 1.05], [1190, 462, 1]]) {
      g.poly([tx, ty - 85 * sc, tx - 32 * sc, ty, tx + 32 * sc, ty]).fill(0x1b4d2a);
      g.poly([tx, ty - 115 * sc, tx - 24 * sc, ty - 45 * sc, tx + 24 * sc, ty - 45 * sc]).fill(0x256338);
    }

    // Flowing water ripples across the river channel
    const ripples = new Container();
    const specs: { g: Graphics; baseX: number; speed: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const rp = new Graphics().roundRect(0, 0, 42 + (i % 3) * 18, 5, 3).fill({ color: C.foam, alpha: 0.45 });
      const bx = (i * 97) % w;
      rp.position.set(bx, 540 + (i % 4) * 32);
      ripples.addChild(rp);
      specs.push({ g: rp, baseX: bx, speed: 35 + (i % 3) * 15 });
    }

    let t = 0;
    c.addChild(g, ripples);
    return Object.assign(c, {
      tick(dt: number) {
        t += dt / 1000;
        for (const s of specs) {
          s.g.x = (s.baseX + t * s.speed) % (w + 60) - 30;
        }
      },
    });
  }

  function riverGround(w: number, top: number, h: number): Graphics {
    const riverGrad = new FillGradient({
      end: { x: 0, y: 1 },
      colorStops: [
        { offset: 0, color: C.riverTop },
        { offset: 1, color: C.riverBot },
      ],
    });
    const g = new Graphics();
    // Mossy left shore & sparkling river
    g.rect(0, top - 16, w, 16).fill(0x5fa137);
    g.rect(0, top, 510, h - top).fill(C.meadow);
    g.rect(470, top, w - 470, h - top).fill(riverGrad);
    g.rect(470, top - 4, w - 470, 6).fill({ color: C.foam, alpha: 0.65 });
    g.rect(0, top - 4, 470, 4).fill({ color: C.green, alpha: 0.55 });
    return g;
  }

  // ---------------------------------------------------------------- Bucky the Beaver Carrier
  const crane: CraneArt = {
    style: 'river',
    railY: 196,
    minY: 235,
    maxY: 545,
    controlsHint: '← → ↑ ↓ Move Beaver  ·  Down = Grab & Stack',
    drawTrack(w: number): Container {
      const c = new Container();
      const g = new Graphics();
      // Subtle woodland river-guide vine/branch arch at top
      g.rect(50, 192, w - 100, 6).fill({ color: 0xffffff, alpha: 0.16 });
      for (let x = 140; x < w - 120; x += 180) {
        g.circle(x, 195, 5).fill({ color: C.foam, alpha: 0.35 });
      }
      c.addChild(g);
      return c;
    },
    createCarrier(): CarrierView {
      const c = new Container() as unknown as CarrierView;
      const tail = new Container();
      tail.position.set(-42, 4);
      tail.addChild(
        new Graphics()
          .ellipse(-22, 0, 26, 12)
          .fill(0x4a3525)
          .stroke({ width: 2, color: 0x2b1d14 }),
      );

      const body = box(new Graphics(), -32, -26, 64, 52, C.fur, 10);
      body.roundRect(-20, -14, 40, 32, 10).fill(C.cream);

      const head = new Graphics();
      head.circle(0, -36, 26).fill(C.fur);
      head.circle(-18, -56, 8).fill(C.fur).circle(18, -56, 8).fill(C.fur);
      head.ellipse(0, -28, 16, 10).fill(C.cream);
      head.circle(0, -33, 5).fill(C.ink);
      // Bright buck teeth
      head.rect(-6, -24, 5, 8).fill(0xffffff).rect(1, -24, 5, 8).fill(0xffffff);
      // Expressive eyes
      head.circle(-11, -40, 4.5).fill(C.ink).circle(11, -40, 4.5).fill(C.ink);
      head.circle(-10, -41, 1.6).fill(0xffffff).circle(12, -41, 1.6).fill(0xffffff);

      const paws = new Graphics();
      const hook = new Container();
      hook.position.set(0, 40);

      const drawPaws = (carrying: boolean) => {
        if (paws.destroyed) return;
        paws.clear();
        const reach = carrying ? 18 : 26;
        paws.roundRect(-reach - 8, 16, 14, 24, 6).fill(C.furLite);
        paws.roundRect(reach - 6, 16, 14, 24, 6).fill(C.furLite);
      };
      drawPaws(false);

      c.addChild(tail, body, head, paws, hook);
      let t = 0;
      Object.assign(c, {
        hook,
        setCarrying: (on: boolean) => drawPaws(on),
        setGrabbing: () => {},
        tick(dt: number) {
          t += dt;
          if (!tail.destroyed) tail.rotation = Math.sin(t / 220) * 0.22;
        },
      });
      return c;
    },
  };

  function createHero(): HeroView {
    const h = new Container() as unknown as HeroView;
    const body = box(new Graphics(), -30, -80, 60, 80, C.fur, 10);
    const hand = new Container();
    hand.position.set(0, -100);
    h.addChild(body, hand);
    Object.assign(h, {
      hand,
      async walkTo(x: number, y: number) {
        const sx = h.x, sy = h.y;
        await tween(h, 240, (p) => h.position.set(sx + (x - sx) * p, sy + (y - sy) * p), ease.inOutCubic);
      },
      async reach() {},
      setCarrying() {},
      async celebrate() {
        sfx.correct();
        await tween(h, 360, (p) => (body.y = -Math.sin(p * Math.PI) * 32));
      },
      async think() {},
      async wave() {},
    });
    return h;
  }

  // ---------------------------------------------------------------- Items (100x100 box)
  function cedarLog(): Graphics {
    const g = new Graphics();
    // Cylindrical cedar log
    g.roundRect(-42, -20, 84, 40, 18).fill(C.bark).stroke({ width: 3, color: 0x452b15 });
    g.roundRect(-34, -14, 58, 10, 5).fill({ color: C.barkLite, alpha: 0.7 });
    // Wood grain cut end on the right
    g.ellipse(30, 0, 14, 19).fill(C.woodCut).stroke({ width: 3, color: C.bark });
    g.ellipse(30, 0, 7, 10).stroke({ width: 2, color: 0xc2935b });
    // Tiny green leaf sprout
    g.ellipse(-10, -24, 10, 5).fill(C.green);
    return g;
  }

  function logRaft(): Graphics {
    const g = box(new Graphics(), -44, -36, 84, 72, C.bark, 10);
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 5; i++) {
        g.circle(-30 + i * 15, -14 + r * 28, 7).fill(C.woodCut).stroke({ width: 2, color: 0x452b15 });
      }
    }
    // Reed rope ties
    g.rect(-40, -6, 76, 6).fill(C.rope);
    return g;
  }

  function acorn(): Graphics {
    const g = new Graphics();
    g.ellipse(0, 12, 24, 28).fill(C.acorn).stroke({ width: 3, color: 0xffe69a });
    g.ellipse(0, -14, 28, 14).fill(C.bark);
    g.rect(-3, -34, 6, 14).fill(0x452b15);
    g.circle(-8, 8, 5).fill({ color: 0xffffff, alpha: 0.65 });
    return g;
  }

  const drawers: Record<string, () => Graphics> = {
    unit: cedarLog,
    cell: cedarLog,
    bundle: logRaft,
    star: acorn,
  };

  function drawItem(kind: string): Container {
    const c = new Container();
    c.addChild((drawers[kind] ?? cedarLog)());
    return c;
  }

  function beaconTower(lit: number): Container & { setLit(v: number): void } {
    const c = new Container() as Container & { setLit(v: number): void };
    const glow = new Graphics().ellipse(0, -210, 150, 190).fill({ color: C.gold, alpha: 0.5 });
    const g = new Graphics();
    box(g, -56, -24, 112, 24, C.bark, 12);
    box(g, -36, -150, 72, 126, C.barkLite, 10);
    const lamp = new Graphics().circle(0, -214, 24).fill(C.gold);
    c.addChild(glow, g, lamp);
    Object.assign(c, {
      setLit(v: number) {
        const k = Math.max(0, Math.min(1, v));
        glow.alpha = 0.55 * k;
        lamp.alpha = 0.25 + 0.75 * k;
      },
    });
    c.setLit(lit);
    return c;
  }

  function drawDepot(): Container {
    const c = new Container();
    const g = new Graphics();
    // Timber Shore log rack
    box(g, -254, -246, 508, 396, C.barkLite, 14);
    g.roundRect(-236, -228, 472, 360, 18).fill(0x2d1e12);
    g.ellipse(0, -246, 256, 22).fill(0x34a853);
    box(g, -254, 134, 508, 20, C.bark, 12);
    c.addChild(g);
    return c;
  }

  // ---------------------------------------------------------------- Sites
  const sites: SiteSpec[] = [
    { id: 'lamp', name: 'Sun Log', itemKind: 'cell', slots: 8 },
    { id: 'relay', name: 'River Post', itemKind: 'cell', slots: 6 },
    { id: 'beacon', name: 'Beaver Dam', itemKind: 'cell', slots: 20, bundleSlots: 9, role: 'story' },
    { id: 'cheers', name: 'Acorn Lineup', itemKind: 'star', slots: 12, role: 'story' },
  ];
  const siteById = (id: string) => sites.find((x) => x.id === id)!;

  type Slot = { x: number; y: number; scale: number };
  const grid = (i: number, kind?: 'unit' | 'bundle'): Slot =>
    kind === 'bundle'
      ? { x: -205 + (i % 3) * 60, y: -58 - Math.floor(i / 3) * 62, scale: 0.56 }
      : { x: -20 + (i % 5) * 52, y: -52 - Math.floor(i / 5) * 64, scale: 0.62 };
  const layouts: Record<string, (i: number, kind?: 'unit' | 'bundle') => Slot> = {
    beacon: grid,
    lamp: (i) => ({ x: -42 + (i % 2) * 84, y: -56 - Math.floor(i / 2) * 82, scale: 0.98 }),
    relay: (i) => ({ x: -112 + (i % 3) * 112, y: -112 - Math.floor(i / 3) * 74, scale: 1 }),
  };

  function createSite(spec: SiteSpec): SiteView {
    const s = new Container() as unknown as SiteView;
    const place = layouts[spec.id] ?? grid;
    const glow = new Graphics();
    const base = new Graphics();
    const ghosts = new Graphics();
    const lights = new Graphics();
    const layer = new Container();
    s.addChild(glow, base, ghosts, lights, layer);
    let t = 0;
    let filled = 0;
    let glowNow = 0;

    if (spec.id === 'beacon') {
      // Interwoven Beaver Dam framing across the river
      base.roundRect(-238, -248, 492, 232, 18).fill({ color: C.bark, alpha: 0.65 });
      box(base, -250, -16, 520, 22, C.earth, 12);
      // Cross-timber dam struts & water foam at base
      for (let x = -220; x <= 220; x += 88) {
        base.rect(x, -244, 14, 230).fill(0x4a2f18);
      }
      base.ellipse(0, 8, 250, 12).fill({ color: C.foam, alpha: 0.6 });
    } else {
      box(base, -180, -16, 360, 22, C.earth, 12);
    }

    for (let i = 0; i < spec.slots; i++) {
      const p = place(i, 'unit');
      const r = 44 * p.scale;
      ghosts.roundRect(p.x - r, p.y - r, r * 2, r * 2, 10).stroke({ width: 3, color: C.foam, alpha: 0.55 });
    }
    for (let i = 0; i < (spec.bundleSlots ?? 0); i++) {
      const p = place(i, 'bundle');
      const r = 46 * p.scale;
      ghosts.roundRect(p.x - r, p.y - r, r * 2, r * 2, 8).stroke({ width: 3, color: C.gold, alpha: 0.6 });
    }

    Object.assign(s, {
      spec,
      slotPlace: (i: number, kind?: 'unit' | 'bundle') => place(i, kind),
      setFilled(value: number) {
        filled = value;
        lights.clear();
        if (spec.bundleSlots) return;
        for (let i = 0; i < spec.slots; i++) lights.circle(-150 + (300 / Math.max(1, spec.slots - 1)) * i, -5, 6).fill(i < value ? C.green : 0x3a4a3e);
      },
      tick(dt: number) {
        t += dt;
        ghosts.alpha = 0.65 + 0.3 * Math.sin(t / 300);
        if (spec.id === 'beacon') {
          glowNow += (Math.min(1, filled / 24) - glowNow) * 0.06;
          glow.clear().ellipse(0, -150, 300, 190).fill({ color: C.gold, alpha: 0.25 * glowNow });
        }
      },
      async complete() {
        sfx.fanfare();
        await tween(s, 500, (q) => s.scale.set(1 + Math.sin(q * Math.PI) * 0.06));
      },
    });
    s.setFilled(0);
    return s;
  }

  async function playHook(_ctx: HookContext): Promise<void> {}

  const L = (k: number) => `${k} ${k === 1 ? 'log' : 'logs'}`;
  const A = (k: number) => `${k} ${k === 1 ? 'acorn' : 'acorns'}`;

  const story: StoryKit = {
    write(sh, rng) {
      const { a, b, c = 0 } = sh.numbers;
      if (sh.act === 'compare') {
        return {
          story: `Bucky has ${A(a)}. Willow has ${A(b)}. How many ${sh.problemType === 'compare-fewer' ? 'fewer does Willow' : 'more does Bucky'} have?`,
          hint: "Line Willow's acorns under Bucky's. Count the extras.",
        };
      }
      if (sh.act === 'fill') {
        return {
          story: `The dam has ${L(a)}. It needs ${b}. How many logs must you move?`,
          hint: `Move logs until the dam shows ${b}.`,
        };
      }
      if (sh.problemType === 'take-from-start-unknown') {
        return {
          story: `Bucky moved ${L(b)} out. Now ${a} are left. How many were there at first?`,
          hint: `Move back ${b} logs. Then count them all.`,
        };
      }
      if (sh.act === 'separate') {
        if (sh.big) {
          return {
            story: `The dam has ${L(a)}. Move ${b} logs back. How many are left?`,
            hint: `Move ${Math.floor(b / 10)} rafts and ${b % 10} logs out.`,
          };
        }
        return rng() < 0.5
          ? { story: `The dam has ${L(a)}. Move ${b} logs out. How many are left?`, hint: `Move ${b} logs out. Count what stays.` }
          : { story: `The dam has ${L(a)}. Take ${b} logs back. How many are left?`, hint: `Take ${b} logs back. Count what stays.` };
      }
      if (sh.act === 'join-separate') {
        return {
          story: `The dam has ${L(a)}. Move ${b} in, then ${c} out. How many now?`,
          hint: `First move ${b} in. Then take ${c} out.`,
        };
      }
      if (sh.big) {
        return {
          story: `The dam has ${L(a)}. Move ${b} more logs in. How many now?`,
          hint: 'Move everything in. Each raft is 10.',
        };
      }
      return sh.exact
        ? { story: `The dam has ${L(a)}. Move all ${b} logs in. How many now?`, hint: `Move ${b} logs in. Count them all.` }
        : { story: `The dam has ${L(a)}. Move ${b} more logs in. How many now?`, hint: `Move ${b} logs in. Count them all.` };
    },
  };

  return {
    id: 'beaver-dam',
    hasHook: false,
    crane,
    story,
    siteFor: (sh) => siteById(sh.act === 'compare' ? 'cheers' : 'beacon'),
    nouns: {
      items: {
        unit: { one: 'log', many: 'logs' },
        cell: { one: 'log', many: 'logs' },
        bundle: { one: 'log raft', many: 'log rafts' },
        star: { one: 'acorn', many: 'acorns' },
      },
      hero: 'Bucky',
      friend: 'Willow',
      helper: 'Bucky',
      place: 'the Beaver Dam',
    },
    fontFamily: 'Fredoka',
    colors: { bg: 0x1a4331, panel: C.panel, panelBorder: C.panelBorder, text: 0xffffff, accent: C.cyan, accent2: C.gold, good: C.green, button: 0x2ca573 },
    copy: {
      title: 'Beaver Dam Builders',
      tagline: 'Move logs onto the dam!',
      start: 'Tap to start',
      sandboxPrompt: 'Move logs to the sun log!',
      siteDone: 'Dam built!',
      celebrate: ['Sturdy dam!', 'Nice log work!', 'Great teamwork!', 'River shines!'],
    },
    groundY: 600,
    drawBackdrop(w, h) {
      const c = sky(w, h);
      c.addChild(riverGround(w, 600, h));
      return c;
    },
    createHero,
    itemKinds: ['unit', 'bundle', 'cell', 'star'],
    drawItem,
    drawDepot,
    drawBeacon: beaconTower,
    sites,
    createSite,
    playHook,
  };
}
