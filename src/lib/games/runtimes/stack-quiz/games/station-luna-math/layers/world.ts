// World layer: station-luna. Space Cargo Crane Bay with PixiJS v8 FillGradient sky,
// beveled cargo crates/pallets, and overhead gantry crane + magnetic grapple claw.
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
  spaceTop: 0x040814,
  spaceBot: 0x13284d,
  nebula: 0x3b1e6b,
  moon: 0x26324f,
  crater: 0x182138,
  white: 0xe9eef8,
  grey: 0x9aa0bd,
  dark: 0x1b233b,
  ink: 0x0b1024,
  cyan: 0x38bdf8,
  cyanBright: 0xbef2ff,
  orange: 0xff8a3d,
  yellow: 0xffd23f,
  blue: 0x2f5fe0,
  green: 0x3ddc97,
  hull: 0x0f172e,
  hullLite: 0x1d2b4f,
  teal: 0x1fa39c,
};

function shade(c: number, f: number): number {
  const ch = (s: number) => Math.max(0, Math.min(255, Math.round(((c >> s) & 255) * f)));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

function box(g: Graphics, x: number, y: number, w: number, h: number, color: number, d = 12): Graphics {
  g.poly([x, y, x + d, y - d, x + w + d, y - d, x + w, y]).fill(shade(color, 1.25));
  g.poly([x + w, y, x + w + d, y - d, x + w + d, y + h - d, x + w, y + h]).fill(shade(color, 0.7));
  g.rect(x, y, w, h).fill(color);
  g.rect(x, y, w, h).stroke({ width: 2, color: shade(color, 0.55), alpha: 0.65 });
  return g;
}

export default function stationLuna(kit: Kit): WorldLayer {
  const { Container, FillGradient, Graphics, tween, ease, sfx } = kit;

  function stars(w: number, h: number, n: number, seed = 11) {
    const c = new Container();
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const list: { g: Graphics; base: number; ph: number }[] = [];
    for (let i = 0; i < n; i++) {
      const g = new Graphics().circle(0, 0, 1 + rnd() * 2.2).fill(0xffffff);
      g.position.set(rnd() * w, rnd() * h);
      const base = 0.35 + rnd() * 0.65;
      g.alpha = base;
      list.push({ g, base, ph: rnd() * 6.28 });
      c.addChild(g);
    }
    let t = 0;
    return Object.assign(c, {
      tick(dt: number) {
        t += dt;
        for (const st of list) st.g.alpha = st.base * (0.6 + 0.4 * Math.sin(t / 600 + st.ph));
      },
    });
  }

  function sky(w: number, h: number) {
    const c = new Container();
    const skyGrad = new FillGradient({
      end: { x: 0, y: 1 },
      colorStops: [
        { offset: 0, color: C.spaceTop },
        { offset: 0.65, color: C.spaceBot },
        { offset: 1, color: 0x1b335c },
      ],
    });
    const earthGlow = new FillGradient({
      type: 'radial',
      center: { x: 0.5, y: 0.5 },
      innerRadius: 0.1,
      outerCenter: { x: 0.5, y: 0.5 },
      outerRadius: 0.5,
      colorStops: [
        { offset: 0, color: 0x38bdf8 },
        { offset: 1, color: 0x09132b },
      ],
    });

    const g = new Graphics().rect(0, 0, w, h).fill(skyGrad);
    g.circle(260, 160, 190).fill({ color: C.nebula, alpha: 0.28 });
    // Glowing Earthrise on upper left
    g.circle(175, 132, 76).fill({ fill: earthGlow, alpha: 0.42 });
    g.circle(175, 132, 50).fill(0x2d7ef7);
    g.circle(160, 120, 18).fill({ color: 0x48e29a, alpha: 0.78 });
    g.circle(192, 146, 15).fill({ color: 0x48e29a, alpha: 0.72 });
    g.circle(175, 132, 53).stroke({ width: 3, color: C.cyanBright, alpha: 0.55 });

    // Hangar support columns & lunar ridge
    g.poly([0, 600, 0, 492, 220, 466, 480, 504, 760, 472, 1020, 492, w, 462, w, 600]).fill(C.moon);
    g.ellipse(340, 542, 74, 16).fill(C.crater);
    g.ellipse(780, 522, 90, 18).fill(C.crater);
    // Hangar pillars holding the gantry rail
    g.rect(36, 178, 22, 422).fill(C.dark).stroke({ width: 2, color: 0x334155 });
    g.rect(w - 58, 178, 22, 422).fill(C.dark).stroke({ width: 2, color: 0x334155 });
    // Station Luna dome silhouette on right
    g.arc(1070, 495, 82, Math.PI, 0).fill(C.hullLite).stroke({ width: 3, color: C.cyan, alpha: 0.5 });
    g.rect(972, 490, 196, 18).fill(C.dark);
    g.roundRect(1036, 448, 68, 24, 8).fill({ color: C.yellow, alpha: 0.8 });

    const st = stars(w, 460, 75);
    c.addChild(g, st);
    return Object.assign(c, { tick: (dt: number) => st.tick(dt) });
  }

  function moonDeck(w: number, top: number, h: number): Graphics {
    const deckGrad = new FillGradient({
      end: { x: 0, y: 1 },
      colorStops: [
        { offset: 0, color: C.hullLite },
        { offset: 1, color: C.hull },
      ],
    });
    const g = new Graphics();
    g.rect(0, top - 16, w, 16).fill(C.hullLite);
    g.rect(0, top, w, h - top).fill(deckGrad);
    for (let x = 0; x < w; x += 48) g.rect(x, top - 16, 44, 3).fill({ color: 0xffffff, alpha: 0.12 });
    g.rect(0, top - 4, w, 4).fill({ color: C.cyan, alpha: 0.72 });
    for (let x = 0; x < w; x += 200) g.rect(x, top, 3, h - top).fill({ color: 0x000000, alpha: 0.25 });
    return g;
  }

  // ---------------------------------------------------------------- Crane & Carrier
  const crane: CraneArt = {
    style: 'gantry',
    railY: 188,
    minY: 235,
    maxY: 545,
    controlsHint: '← → ↑ ↓ Move Crane  ·  Down = Grab & Drop',
    drawTrack(w: number): Container {
      const c = new Container();
      const g = new Graphics();
      g.rect(36, 174, w - 72, 22).fill(0x283554).stroke({ width: 2, color: 0x475569 });
      g.rect(36, 170, w - 72, 6).fill(C.cyan);
      for (let x = 60; x < w - 90; x += 64) {
        g.poly([x, 178, x + 22, 178, x + 12, 192, x - 10, 192]).fill({ color: C.orange, alpha: 0.85 });
      }
      // End bumpers
      g.roundRect(36, 164, 24, 36, 6).fill(C.orange);
      g.roundRect(w - 60, 164, 24, 36, 6).fill(C.orange);
      c.addChild(g);
      return c;
    },
    createCarrier(): CarrierView {
      const c = new Container() as unknown as CarrierView;
      const trolley = box(new Graphics(), -40, -34, 80, 38, C.orange, 10);
      trolley.roundRect(-24, -26, 48, 20, 6).fill(C.ink);
      trolley.circle(-12, -16, 4).fill(C.cyan).circle(12, -16, 4).fill(C.cyan);

      const claw = new Graphics();
      const magnetGlow = new Graphics();
      const hook = new Container();
      hook.position.set(0, 38);

      let isCarrying = false;
      let t = 0;

      const drawClaw = (carrying: boolean) => {
        if (claw.destroyed) return;
        isCarrying = carrying;
        claw.clear();
        const spread = carrying ? 20 : 30;
        claw.roundRect(-16, 2, 32, 14, 5).fill(C.grey);
        claw.moveTo(-10, 14).lineTo(-spread, 36).lineTo(-spread + 10, 48).stroke({ width: 6, color: C.cyan });
        claw.moveTo(10, 14).lineTo(spread, 36).lineTo(spread - 10, 48).stroke({ width: 6, color: C.cyan });
      };
      drawClaw(false);
      c.addChild(magnetGlow, trolley, claw, hook);

      Object.assign(c, {
        hook,
        setCarrying(on: boolean) {
          drawClaw(on);
        },
        setGrabbing() {},
        tick(dt: number) {
          t += dt;
          if (magnetGlow.destroyed) return;
          magnetGlow.clear();
          const pulse = 0.25 + 0.18 * Math.sin(t / 220);
          magnetGlow.circle(0, 34, isCarrying ? 26 : 18).fill({ color: isCarrying ? C.green : C.cyan, alpha: pulse });
        },
      });
      return c;
    },
  };

  // Fallback HeroView (for build sandbox / contract completeness)
  function createHero(): HeroView {
    const h = new Container() as unknown as HeroView;
    const rig = new Container();
    h.addChild(rig);
    const tread = box(new Graphics(), -50, -34, 100, 34, C.dark, 14);
    const body = box(new Graphics(), -38, -104, 76, 70, C.white, 14);
    body.roundRect(-24, -92, 48, 30, 6).fill(C.orange);
    const head = new Container();
    head.position.set(0, -108);
    const skull = box(new Graphics(), -46, -74, 92, 70, C.white, 14);
    skull.roundRect(-36, -64, 72, 50, 12).fill(C.ink);
    skull.roundRect(-24, -52, 16, 24, 6).fill(C.cyan).roundRect(8, -52, 16, 24, 6).fill(C.cyan);
    head.addChild(skull);
    const hand = new Container();
    hand.position.set(0, -232);
    rig.addChild(tread, body, head, hand);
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
        await tween(h, 360, (p) => (rig.y = -Math.sin(p * Math.PI) * 36));
      },
      async think() {},
      async wave() {},
    });
    return h;
  }

  // ---------------------------------------------------------------- Items (100x100 box)
  function cargoCrate(): Graphics {
    const g = box(new Graphics(), -34, -34, 68, 68, C.teal, 10);
    // Hazard corner & glowing cyan energy window
    g.rect(-34, -34, 68, 12).fill(C.yellow);
    for (let x = -30; x < 26; x += 18) g.poly([x, -34, x + 8, -34, x + 2, -22, x - 6, -22]).fill(C.ink);
    g.roundRect(-18, -12, 36, 32, 6).fill(C.ink);
    g.roundRect(-12, -6, 24, 20, 4).fill(C.cyan).roundRect(-6, -2, 12, 12, 2).fill({ color: 0xffffff, alpha: 0.88 });
    return g;
  }

  function cargoPallet(): Graphics {
    const g = box(new Graphics(), -44, -38, 84, 76, 0x33477a, 12);
    g.rect(-38, -32, 72, 64).fill(0x16203d);
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 5; i++) {
        g.roundRect(-34 + i * 14, -28 + r * 30, 10, 26, 3).fill(C.cyanBright);
      }
    }
    return g;
  }

  function cheerStar(): Graphics {
    const g = new Graphics();
    g.star(0, 0, 5, 42, 19).fill(C.yellow).stroke({ width: 4, color: 0xfff2a8 });
    g.circle(-10, -8, 5).fill({ color: 0xffffff, alpha: 0.7 });
    return g;
  }

  const drawers: Record<string, () => Graphics> = {
    unit: cargoCrate,
    cell: cargoCrate,
    bundle: cargoPallet,
    star: cheerStar,
  };

  function drawItem(kind: string): Container {
    const c = new Container();
    c.addChild((drawers[kind] ?? cargoCrate)());
    return c;
  }

  function beaconTower(lit: number): Container & { setLit(v: number): void } {
    const c = new Container() as Container & { setLit(v: number): void };
    const glow = new Graphics().ellipse(0, -210, 150, 190).fill({ color: C.cyan, alpha: 0.5 });
    const g = new Graphics();
    box(g, -60, -24, 120, 24, C.dark, 14);
    box(g, -40, -150, 80, 126, C.hullLite, 12);
    g.roundRect(-30, -140, 60, 104, 8).fill(0x0c1230);
    box(g, -52, -176, 104, 28, C.grey, 12);
    const lamp = new Graphics().circle(0, -214, 24).fill(C.cyanBright);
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
    box(g, -252, -246, 504, 18, C.white, 10);
    for (let x = -236; x < 232; x += 48) g.poly([x, -246, x + 18, -246, x + 6, -228, x - 12, -228]).fill(C.orange);
    g.rect(-236, -232, 472, 368).fill(0x101733);
    for (let x = -118; x < 236; x += 118) g.rect(x - 1, -232, 3, 368).fill({ color: 0xffffff, alpha: 0.06 });
    box(g, -254, -232, 20, 368, C.white, 8);
    box(g, 234, -232, 20, 368, C.white, 8);
    box(g, -254, 134, 508, 20, C.dark, 14);
    g.circle(-205, 144, 5).fill(C.green).circle(205, 144, 5).fill(C.green);
    c.addChild(g);
    return c;
  }

  // ---------------------------------------------------------------- Sites
  const sites: SiteSpec[] = [
    { id: 'lamp', name: 'Solar Lamp', itemKind: 'cell', slots: 8 },
    { id: 'relay', name: 'Crater Relay', itemKind: 'cell', slots: 6 },
    { id: 'beacon', name: 'Storage Bay', itemKind: 'cell', slots: 20, bundleSlots: 9, role: 'story' },
    { id: 'cheers', name: 'Star Lineup', itemKind: 'star', slots: 12, role: 'story' },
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
      base.roundRect(-238, -248, 492, 232, 14).fill({ color: 0x101733, alpha: 0.72 });
      box(base, -250, -16, 520, 22, C.grey, 14);
      box(base, -248, -250, 12, 234, C.dark, 6);
      box(base, -60, -250, 10, 234, C.dark, 6);
      box(base, 256, -250, 12, 234, C.dark, 6);
      box(base, -60, -306, 120, 40, C.white, 10);
    } else {
      box(base, -180, -16, 360, 22, C.grey, 14);
    }

    for (let i = 0; i < spec.slots; i++) {
      const p = place(i, 'unit');
      const r = 44 * p.scale;
      ghosts.roundRect(p.x - r, p.y - r, r * 2, r * 2, 10).stroke({ width: 3, color: C.cyan, alpha: 0.36 });
    }
    for (let i = 0; i < (spec.bundleSlots ?? 0); i++) {
      const p = place(i, 'bundle');
      const r = 46 * p.scale;
      ghosts.roundRect(p.x - r, p.y - r, r * 2, r * 2, 8).stroke({ width: 3, color: C.yellow, alpha: 0.45 });
    }

    Object.assign(s, {
      spec,
      slotPlace: (i: number, kind?: 'unit' | 'bundle') => place(i, kind),
      setFilled(value: number) {
        filled = value;
        lights.clear();
        if (spec.bundleSlots) return;
        for (let i = 0; i < spec.slots; i++) lights.circle(-150 + (300 / Math.max(1, spec.slots - 1)) * i, -5, 6).fill(i < value ? C.green : 0x3a3f58);
      },
      tick(dt: number) {
        t += dt;
        ghosts.alpha = 0.65 + 0.3 * Math.sin(t / 300);
        if (spec.id === 'beacon') {
          glowNow += (Math.min(1, filled / 24) - glowNow) * 0.06;
          glow.clear().ellipse(0, -150, 300, 190).fill({ color: C.cyan, alpha: 0.28 * glowNow });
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

  const K = (k: number) => `${k} ${k === 1 ? 'crate' : 'crates'}`;
  const S = (k: number) => `${k} ${k === 1 ? 'star' : 'stars'}`;

  const story: StoryKit = {
    write(sh, rng) {
      const { a, b, c = 0 } = sh.numbers;
      if (sh.act === 'compare') {
        return {
          story: `Sunny has ${S(a)}. Cosmo has ${S(b)}. How many ${sh.problemType === 'compare-fewer' ? 'fewer does Cosmo' : 'more does Sunny'} have?`,
          hint: "Line Cosmo's stars under Sunny's. Count the extras.",
        };
      }
      if (sh.act === 'fill') {
        return {
          story: `The bay has ${K(a)}. It needs ${b}. How many crates must you move?`,
          hint: `Move crates until the bay shows ${b}.`,
        };
      }
      if (sh.problemType === 'take-from-start-unknown') {
        return {
          story: `Crane moved ${K(b)} out. Now ${a} are left. How many were there at first?`,
          hint: `Move back ${b} crates. Then count them all.`,
        };
      }
      if (sh.act === 'separate') {
        if (sh.big) {
          return {
            story: `The bay has ${K(a)}. Move ${b} crates back. How many are left?`,
            hint: `Move ${Math.floor(b / 10)} pallets and ${b % 10} crates out.`,
          };
        }
        return rng() < 0.5
          ? { story: `The bay has ${K(a)}. Move ${b} crates out. How many are left?`, hint: `Move ${b} crates out. Count what stays.` }
          : { story: `The bay has ${K(a)}. Take ${b} crates back. How many are left?`, hint: `Take ${b} crates back. Count what stays.` };
      }
      if (sh.act === 'join-separate') {
        return {
          story: `The bay has ${K(a)}. Move ${b} in, then ${c} out. How many now?`,
          hint: `First move ${b} in. Then take ${c} out.`,
        };
      }
      if (sh.big) {
        return {
          story: `The bay has ${K(a)}. Move ${b} more crates in. How many now?`,
          hint: 'Move everything in. Each pallet is 10.',
        };
      }
      return sh.exact
        ? { story: `The bay has ${K(a)}. Move all ${b} crates in. How many now?`, hint: `Move ${b} crates in. Count them all.` }
        : { story: `The bay has ${K(a)}. Move ${b} more crates in. How many now?`, hint: `Move ${b} crates in. Count them all.` };
    },
  };

  return {
    id: 'station-luna',
    hasHook: false,
    crane,
    story,
    siteFor: (sh) => siteById(sh.act === 'compare' ? 'cheers' : 'beacon'),
    nouns: {
      items: {
        unit: { one: 'crate', many: 'crates' },
        cell: { one: 'crate', many: 'crates' },
        bundle: { one: 'pallet', many: 'pallets' },
        star: { one: 'star', many: 'stars' },
      },
      hero: 'Sunny',
      friend: 'Cosmo',
      helper: 'Bolt',
      place: 'Storage Bay',
    },
    fontFamily: 'Fredoka',
    colors: { bg: C.spaceTop, panel: 0x131d3b, panelBorder: 0x38bdf8, text: 0xffffff, accent: C.cyan, accent2: C.yellow, good: C.green, button: 0x2f7de0 },
    copy: {
      title: 'Station Luna Cargo Crane',
      tagline: 'Move crates with the crane!',
      start: 'Tap to start',
      sandboxPrompt: 'Move crates to the lamp!',
      siteDone: 'Powered!',
      celebrate: ['Full power!', 'Nice crane work!', 'Great teamwork!', 'Station Luna shines!'],
    },
    groundY: 600,
    drawBackdrop(w, h) {
      const c = sky(w, h);
      c.addChild(moonDeck(w, 600, h));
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
