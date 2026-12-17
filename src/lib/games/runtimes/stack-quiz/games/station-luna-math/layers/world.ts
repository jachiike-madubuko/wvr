// World layer: station-luna. Immersed in Weavr's Station Luna (Sunny, Cosmo, Bolt, fuel cells, moon dust).
// Cloned from ships-echo; preserves site ids (lamp, relay, beacon, gloom, cheers) and item kinds for contract compatibility.
import type { Container, Graphics, HeroView, HookContext, Kit, SiteSpec, SiteView, StoryKit, WorldLayer } from '../../../engine/layers/types';

const C = {
  space: 0x060b18,
  nebula: 0x3b1e6b,
  nebula2: 0x13294d,
  moon: 0x2a3656,
  moonTop: 0x3f507a,
  crater: 0x1d2740,
  white: 0xe9eef8,
  grey: 0x9aa0bd,
  dark: 0x202742,
  ink: 0x0e1430,
  cyan: 0x38bdf8,
  orange: 0xff8a3d,
  yellow: 0xffd23f,
  blue: 0x2f5fe0,
  green: 0x3ddc97,
  light: 0x38bdf8,
  light2: 0xbef2ff,
  gloom: 0x3a1f5e,
  gloom2: 0x7a3fa8,
  gloom3: 0xa23a9c,
  hull: 0x111a33,
  hullLite: 0x1f2d54,
  gold: 0xffd23f,
  teal: 0x2ec4b6,
};

function shade(c: number, f: number): number {
  const ch = (s: number) => Math.max(0, Math.min(255, Math.round(((c >> s) & 255) * f)));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

function box(g: Graphics, x: number, y: number, w: number, h: number, color: number, d = 12): Graphics {
  g.poly([x, y, x + d, y - d, x + w + d, y - d, x + w, y]).fill(shade(color, 1.25));
  g.poly([x + w, y, x + w + d, y - d, x + w + d, y + h - d, x + w, y + h]).fill(shade(color, 0.7));
  g.rect(x, y, w, h).fill(color);
  g.rect(x, y, w, h).stroke({ width: 2, color: shade(color, 0.55), alpha: 0.6 });
  return g;
}

export default function stationLuna(kit: Kit): WorldLayer {
  const { Container, Graphics, tween, ease, label, sfx } = kit;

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
    const g = new Graphics().rect(0, 0, w, h).fill(C.space);
    g.circle(260, 170, 190).fill({ color: C.nebula, alpha: 0.3 });
    g.circle(860, 140, 220).fill({ color: C.nebula2, alpha: 0.45 });
    // Blue Earth on the upper left
    g.circle(175, 135, 52).fill(0x2d7ef7);
    g.circle(160, 122, 20).fill({ color: 0x48e29a, alpha: 0.75 });
    g.circle(192, 148, 16).fill({ color: 0x48e29a, alpha: 0.7 });
    g.circle(175, 135, 56).stroke({ width: 3, color: 0x7dd3fc, alpha: 0.45 });
    // Crater Bay hills & Station Luna dome on the horizon
    g.poly([0, 600, 0, 495, 220, 468, 480, 505, 760, 472, 1020, 492, w, 460, w, 600]).fill(C.moon);
    g.ellipse(340, 540, 74, 16).fill(C.crater);
    g.ellipse(780, 520, 90, 18).fill(C.crater);
    // Station Luna dome silhouette on the right
    g.arc(1060, 495, 85, Math.PI, 0).fill(C.hullLite).stroke({ width: 3, color: C.cyan, alpha: 0.45 });
    g.rect(960, 490, 200, 18).fill(C.dark);
    g.roundRect(1025, 446, 70, 26, 8).fill({ color: C.gold, alpha: 0.75 });
    // Solar panel wing next to the dome
    box(g, 1140, 430, 96, 54, C.blue, 8);
    for (let x = 1156; x < 1230; x += 22) g.rect(x, 434, 2, 46).fill({ color: C.light2, alpha: 0.5 });

    const st = stars(w, 460, 75);
    c.addChild(g, st);
    return Object.assign(c, { tick: (dt: number) => st.tick(dt) });
  }

  function moonDeck(w: number, top: number, h: number): Graphics {
    const g = new Graphics();
    g.rect(0, top - 16, w, 16).fill(C.hullLite);
    g.rect(0, top, w, h - top).fill(C.hull);
    for (let x = 0; x < w; x += 48) g.rect(x, top - 16, 44, 3).fill({ color: 0xffffff, alpha: 0.1 });
    g.rect(0, top - 4, w, 4).fill({ color: C.cyan, alpha: 0.65 });
    for (let x = 0; x < w; x += 200) g.rect(x, top, 3, h - top).fill({ color: 0x000000, alpha: 0.25 });
    return g;
  }

  function createHero(): HeroView {
    const h = new Container() as unknown as HeroView;
    const rig = new Container();
    h.addChild(rig);

    const tread = box(new Graphics(), -50, -34, 100, 34, C.dark, 14);
    for (const x of [-34, 0, 34]) tread.circle(x, -16, 10).fill(0x171b2e).circle(x, -16, 4).fill(C.grey);

    const body = box(new Graphics(), -38, -104, 76, 70, C.white, 14);
    body.roundRect(-24, -92, 48, 30, 6).fill(C.orange);
    body.circle(0, -77, 6).fill(C.yellow);

    const armL = new Container();
    armL.position.set(-38, -96);
    armL.addChild(box(new Graphics(), -18, 0, 16, 52, C.grey, 6).rect(-22, 50, 24, 12).fill(C.dark));
    const armR = new Container();
    armR.position.set(38, -96);
    armR.addChild(box(new Graphics(), 2, 0, 16, 52, C.grey, 6).rect(-2, 50, 24, 12).fill(C.dark));

    const head = new Container();
    head.position.set(0, -108);
    const skull = box(new Graphics(), -46, -74, 92, 70, C.white, 14);
    skull.roundRect(-36, -64, 72, 50, 12).fill(C.ink);
    skull.moveTo(0, -74).lineTo(0, -96).stroke({ width: 5, color: C.grey });
    const bulb = new Graphics().circle(0, -102, 9).fill(C.yellow);
    const eyes = new Graphics();
    const drawEyes = (mood: 'open' | 'blink' | 'happy') => {
      if (eyes.destroyed) return;
      eyes.clear();
      if (mood === 'open') eyes.roundRect(-24, -52, 16, 24, 6).fill(C.cyan).roundRect(8, -52, 16, 24, 6).fill(C.cyan);
      else if (mood === 'blink') eyes.rect(-24, -42, 16, 4).fill(C.cyan).rect(8, -42, 16, 4).fill(C.cyan);
      else eyes.arc(-16, -36, 9, Math.PI, 0).stroke({ width: 5, color: C.cyan }).arc(16, -36, 9, Math.PI, 0).stroke({ width: 5, color: C.cyan });
    };
    drawEyes('open');
    head.addChild(skull, bulb, eyes);

    const hand = new Container();
    hand.position.set(0, -232);
    const bubble = new Container();
    bubble.addChild(new Graphics().circle(0, 0, 30).fill(0xffffff).circle(-26, 34, 8).fill(0xffffff), label('?', 40, C.ink));
    bubble.position.set(62, -230);
    bubble.visible = false;

    rig.addChild(tread, armL, armR, body, head, hand, bubble);

    let t = 0;
    let blinkAt = 2500;
    let mood: 'open' | 'happy' = 'open';
    let moving = false;
    let carrying = false;
    let walkId = 0;

    const setArms = (l: number, r: number, ms = 160) => {
      const l0 = armL.rotation, r0 = armR.rotation;
      return tween(h, ms, (p) => {
        armL.rotation = l0 + (l - l0) * p;
        armR.rotation = r0 + (r - r0) * p;
      }, ease.outCubic);
    };
    const UP = 2.75;

    Object.assign(h, {
      hand,
      tick(dt: number) {
        t += dt;
        bulb.alpha = 0.65 + 0.35 * Math.sin(t / 250);
        if (!moving) rig.y = Math.sin(t / 500) * 2;
        if (mood === 'open') {
          blinkAt -= dt;
          if (blinkAt < 0) drawEyes('blink');
          if (blinkAt < -120) {
            drawEyes('open');
            blinkAt = 2200 + Math.random() * 2400;
          }
        }
      },
      async walkTo(x: number, y: number) {
        const id = ++walkId;
        const sx = h.x, sy = h.y;
        const dist = Math.hypot(x - sx, y - sy);
        if (dist < 2) return;
        moving = true;
        const lean = x > sx ? 0.07 : -0.07;
        await tween(h, Math.max(260, dist * 1.7), (p) => {
          if (id !== walkId) return;
          h.position.set(sx + (x - sx) * p, sy + (y - sy) * p);
          rig.rotation = lean * Math.sin(p * Math.PI);
          rig.y = -Math.abs(Math.sin(p * Math.PI * 6)) * 4;
        }, ease.inOutCubic);
        if (id !== walkId) return;
        rig.rotation = 0;
        moving = false;
      },
      async reach() {
        const l = carrying ? UP : 0, r = carrying ? -UP : 0;
        await setArms(carrying ? UP - 0.4 : 0.9, carrying ? -UP + 0.4 : -0.9, 130);
        await setArms(l, r, 130);
      },
      setCarrying(on: boolean) {
        carrying = on;
        void setArms(on ? UP : 0, on ? -UP : 0);
      },
      async celebrate() {
        mood = 'happy';
        drawEyes('happy');
        sfx.correct();
        void setArms(UP, -UP);
        for (let i = 0; i < 2; i++) await tween(h, 380, (p) => (rig.y = -Math.sin(p * Math.PI) * 46));
        await setArms(carrying ? UP : 0, carrying ? -UP : 0);
        mood = 'open';
        drawEyes('open');
      },
      async think() {
        bubble.visible = true;
        await tween(h, 900, (p) => (head.rotation = Math.sin(p * Math.PI) * 0.18));
        bubble.visible = false;
      },
      async wave() {
        await tween(h, 1100, (p) => (armR.rotation = -2.4 + Math.sin(p * Math.PI * 6) * 0.45));
        await setArms(0, 0);
      },
    });
    return h;
  }

  function fuelCell(): Graphics {
    const g = box(new Graphics(), -24, -34, 48, 68, C.teal, 10);
    g.rect(-14, -42, 28, 8).fill(C.grey);
    g.roundRect(-14, -24, 28, 48, 8).fill(C.cyan).roundRect(-8, -16, 16, 32, 6).fill({ color: 0xffffff, alpha: 0.9 });
    return g;
  }

  function fuelCrate(): Graphics {
    const g = box(new Graphics(), -44, -38, 82, 76, 0x3b4d8a, 12);
    g.rect(-38, -32, 70, 64).fill(shade(0x3b4d8a, 0.6));
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) g.roundRect(-35 + i * 14, -28 + r * 30, 10, 26, 3).fill(C.light2);
    return g;
  }

  function dustPuff(tint: number): Graphics {
    const g = new Graphics();
    g.circle(0, 4, 28).fill({ color: tint, alpha: 0.88 });
    g.circle(-18, 10, 20).fill({ color: tint, alpha: 0.82 });
    g.circle(18, 10, 20).fill({ color: tint, alpha: 0.82 });
    g.circle(2, -12, 20).fill({ color: shade(tint, 1.35), alpha: 0.75 });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      g.circle(Math.cos(a) * 28, 4 + Math.sin(a) * 22, 4).fill({ color: 0xe6c8ff, alpha: 0.4 });
    }
    return g;
  }

  function dustClump(): Graphics {
    const g = new Graphics();
    g.circle(0, 0, 44).fill({ color: C.gloom, alpha: 0.96 });
    g.circle(-30, 12, 30).fill({ color: C.gloom, alpha: 0.94 });
    g.circle(30, 12, 30).fill({ color: C.gloom, alpha: 0.94 });
    g.circle(0, -26, 30).fill({ color: C.gloom2, alpha: 0.8 });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) g.circle(-32 + i * 16, -6 + r * 22, 4).fill({ color: 0xb79ced, alpha: 0.75 });
    return g;
  }

  function cheerStar(): Graphics {
    const g = new Graphics();
    g.star(0, 0, 5, 42, 19).fill(C.yellow).stroke({ width: 4, color: 0xfff2a8 });
    g.circle(-10, -8, 5).fill({ color: 0xffffff, alpha: 0.7 });
    return g;
  }

  const drawers: Record<string, () => Graphics> = {
    unit: fuelCell,
    cell: fuelCell,
    bundle: fuelCrate,
    wisp: () => dustPuff(C.gloom2),
    clump: dustClump,
    star: cheerStar,
  };

  function drawItem(kind: string): Container {
    const c = new Container();
    c.addChild((drawers[kind] ?? fuelCell)());
    return c;
  }

  function beaconTower(lit: number): Container & { setLit(v: number): void } {
    const c = new Container() as Container & { setLit(v: number): void };
    const glow = new Graphics().ellipse(0, -210, 150, 190).fill({ color: C.cyan, alpha: 0.5 });
    const g = new Graphics();
    box(g, -60, -24, 120, 24, C.dark, 14);
    box(g, -40, -150, 80, 126, C.hullLite, 12);
    g.roundRect(-30, -140, 60, 104, 8).fill(0x0c1230);
    for (let y = -130; y < -48; y += 16) g.rect(-22, y, 44, 3).fill({ color: C.cyan, alpha: 0.4 });
    box(g, -52, -176, 104, 28, C.grey, 12);
    g.ellipse(0, -180, 46, 20).fill(C.dark);
    g.circle(0, -214, 34).fill(C.dark);
    const lamp = new Graphics().circle(0, -214, 24).fill(C.light2).circle(0, -214, 11).fill({ color: 0xffffff, alpha: 0.9 });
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
    box(g, -270, -300, 44, 70, C.grey, 10);
    box(g, 226, -300, 44, 70, C.grey, 10);
    g.poly([-262, -230, -234, -230, -248, -190]).fill({ color: C.orange, alpha: 0.9 });
    g.poly([234, -230, 262, -230, 248, -190]).fill({ color: C.orange, alpha: 0.9 });
    box(g, -236, 120, 18, 30, C.dark, 6);
    box(g, 218, 120, 18, 30, C.dark, 6);
    g.rect(-236, -232, 472, 368).fill(0x121936);
    for (let x = -118; x < 236; x += 118) g.rect(x - 1, -232, 3, 368).fill({ color: 0xffffff, alpha: 0.06 });
    box(g, -252, -246, 504, 18, C.white, 10);
    for (let x = -236; x < 232; x += 48) g.poly([x, -246, x + 18, -246, x + 6, -228, x - 12, -228]).fill(C.orange);
    box(g, -254, -232, 20, 368, C.white, 8);
    box(g, 234, -232, 20, 368, C.white, 8);
    box(g, -254, 134, 508, 20, C.dark, 14);
    g.circle(-205, 144, 5).fill(C.green).circle(205, 144, 5).fill(C.green);
    box(g, -110, -316, 220, 72, C.white, 12);
    g.roundRect(-92, -302, 184, 36, 8).fill(C.ink).roundRect(-80, -295, 60, 22, 5).fill({ color: C.cyan, alpha: 0.8 });
    g.poly([254, 110, 330, 154, 254, 154]).fill(C.grey).poly([254, 110, 330, 154, 322, 154, 254, 118]).fill(shade(C.grey, 1.2));
    c.addChild(g);
    return c;
  }

  const sites: SiteSpec[] = [
    { id: 'lamp', name: 'Solar Lamp', itemKind: 'cell', slots: 8 },
    { id: 'relay', name: 'Crater Relay', itemKind: 'cell', slots: 6 },
    { id: 'beacon', name: 'Station Luna Core', itemKind: 'cell', slots: 20, bundleSlots: 9, role: 'story' },
    { id: 'gloom', name: 'Dust Cloud', itemKind: 'cell', slots: 20, bundleSlots: 9, role: 'story', mode: 'dissolve', remainKinds: { unit: 'wisp', bundle: 'clump' } },
    { id: 'cheers', name: 'Star Lineup', itemKind: 'star', slots: 12, role: 'story' },
  ];
  const siteById = (id: string) => sites.find((x) => x.id === id)!;

  type Slot = { x: number; y: number; scale: number };
  const grid = (i: number, kind?: 'unit' | 'bundle'): Slot =>
    kind === 'bundle' ? { x: -205 + (i % 3) * 60, y: -58 - Math.floor(i / 3) * 62, scale: 0.56 } : { x: -20 + (i % 5) * 52, y: -52 - Math.floor(i / 5) * 64, scale: 0.62 };
  const layouts: Record<string, (i: number, kind?: 'unit' | 'bundle') => Slot> = {
    beacon: grid,
    gloom: (i, kind) => (kind === 'bundle' ? { x: -205 + (i % 3) * 66, y: -120 - Math.floor(i / 3) * 70, scale: 0.78 } : { x: -20 + (i % 5) * 56, y: -96 - Math.floor(i / 5) * 58, scale: 0.78 }),
    lamp: (i) => ({ x: -42 + (i % 2) * 84, y: -56 - Math.floor(i / 2) * 82, scale: 0.98 }),
    relay: (i) => ({ x: -112 + (i % 3) * 112, y: -112 - Math.floor(i / 3) * 74, scale: 1 }),
  };

  function sparkle(parent: Container, x: number, y: number, n = 14, colors = [C.gold, C.light2]): void {
    for (let i = 0; i < n; i++) {
      const sp = new Graphics().star(0, 0, 4, 9, 3).fill(colors[i % colors.length]);
      sp.position.set(x, y);
      parent.addChild(sp);
      const a = (i / n) * Math.PI * 2;
      const r = 90 + (i % 3) * 40;
      void tween(sp, 700, (p) => {
        sp.position.set(x + Math.cos(a) * r * p, y + Math.sin(a) * r * p);
        sp.alpha = 1 - p;
        sp.rotation = p * 3;
      }, ease.outCubic).then(() => sp.destroy());
    }
  }

  type Wisp = Container & { baseY: number; phase: number };

  function createSite(spec: SiteSpec): SiteView {
    const s = new Container() as unknown as SiteView;
    const place = layouts[spec.id] ?? grid;
    const glow = new Graphics();
    const base = new Graphics();
    const ghosts = new Graphics();
    const lights = new Graphics();
    const layer = new Container();
    const top = new Container();
    s.addChild(glow, base, ghosts, lights, layer, top);
    let t = 0;
    let filled = 0;
    let glowNow = 0;
    const wisps: Record<'unit' | 'bundle', Wisp[]> = { unit: [], bundle: [] };

    if (spec.id === 'beacon') {
      base.roundRect(-238, -248, 492, 232, 14).fill({ color: 0x141a3a, alpha: 0.6 });
      box(base, -250, -16, 520, 22, C.grey, 14);
      box(base, -248, -250, 12, 234, C.dark, 6);
      box(base, -60, -250, 10, 234, C.dark, 6);
      box(base, 256, -250, 12, 234, C.dark, 6);
      box(base, -60, -306, 120, 40, C.white, 10);
      base.ellipse(0, -312, 54, 22).fill(C.grey);
    } else if (spec.mode === 'dissolve') {
      base.roundRect(-250, -312, 520, 296, 30).fill({ color: 0x1b1240, alpha: 0.4 }).stroke({ width: 3, color: 0x6a58b8, alpha: 0.35 });
      box(base, -250, -16, 520, 22, C.grey, 14);
    } else {
      box(base, -180, -16, 360, 22, C.grey, 14);
      if (spec.id === 'relay') {
        box(base, -150, -150, 14, 134, C.dark, 6);
        box(base, 136, -150, 14, 134, C.dark, 6);
      }
    }
    if (spec.mode !== 'dissolve') {
      for (let i = 0; i < spec.slots; i++) {
        const p = place(i, 'unit');
        const r = 44 * p.scale;
        ghosts.roundRect(p.x - r, p.y - r, r * 2, r * 2, 10).stroke({ width: 3, color: C.light, alpha: 0.4 });
      }
      for (let i = 0; i < (spec.bundleSlots ?? 0); i++) {
        const p = place(i, 'bundle');
        const r = 46 * p.scale;
        ghosts.roundRect(p.x - r, p.y - r, r * 2, r * 2, 8).stroke({ width: 3, color: 0x7a8ad8, alpha: 0.55 });
      }
    }

    const poke = (w: Wisp) => {
      s.onPoke?.();
      void tween(w, 420, (p) => (w.rotation = Math.sin(p * Math.PI * 4) * 0.12 * (1 - p)));
    };

    Object.assign(s, {
      spec,
      slotPlace: (i: number, kind?: 'unit' | 'bundle') => place(i, kind),
      setFilled(value: number) {
        filled = value;
        lights.clear();
        if (spec.bundleSlots || spec.mode === 'dissolve') return;
        for (let i = 0; i < spec.slots; i++) lights.circle(-150 + (300 / Math.max(1, spec.slots - 1)) * i, -5, 6).fill(i < value ? C.green : 0x3a3f58);
      },
      setWisps(load: { bundles: number; units: number }, groups?: number[]) {
        layer.removeChildren().forEach((c) => c.destroy({ children: true }));
        wisps.unit = [];
        wisps.bundle = [];
        const tint = (i: number) => (groups && groups.length > 1 && i >= groups[0] ? C.gloom3 : C.gloom2);
        const make = (kind: 'unit' | 'bundle', i: number) => {
          const p = place(i, kind);
          const w = new Container() as Wisp;
          w.addChild(kind === 'bundle' ? dustClump() : dustPuff(tint(i)));
          w.scale.set(p.scale * 1.15);
          w.position.set(p.x, p.y);
          w.baseY = p.y;
          w.phase = Math.random() * 6.28;
          w.eventMode = 'static';
          w.cursor = 'pointer';
          w.hitArea = { contains: (x: number, y: number) => x * x + y * y <= 46 * 46 };
          w.on('pointertap', () => poke(w));
          layer.addChild(w);
          wisps[kind].push(w);
        };
        for (let i = 0; i < load.bundles; i++) make('bundle', i);
        for (let i = 0; i < load.units; i++) make('unit', i);
      },
      wispPoints() {
        return [...wisps.bundle, ...wisps.unit].filter((x) => !x.destroyed && x.eventMode === 'static').map((x) => ({ x: x.x, y: x.y }));
      },
      dissolved(i: number, kind: 'unit' | 'bundle') {
        const w = wisps[kind][i];
        if (!w || w.destroyed) return;
        w.eventMode = 'none';
        sparkle(top, w.x, w.y, 6, [C.light, C.light2]);
        void tween(w, 420, (p) => (w.alpha = 1 - p), ease.outCubic);
      },
      restored(i: number, kind: 'unit' | 'bundle') {
        const w = wisps[kind][i];
        if (!w || w.destroyed) return;
        w.eventMode = 'static';
        void tween(w, 360, (p) => (w.alpha = p), ease.outCubic);
      },
      tick(dt: number) {
        t += dt;
        ghosts.alpha = 0.7 + 0.3 * Math.sin(t / 300);
        for (const k of ['unit', 'bundle'] as const) for (const w of wisps[k]) if (!w.destroyed) w.y = w.baseY + Math.sin(t / 700 + w.phase) * 4;
        if (spec.id === 'beacon') {
          glowNow += (Math.min(1, filled / 24) - glowNow) * 0.06;
          glow.clear().ellipse(0, -150, 300, 190).fill({ color: C.light, alpha: 0.3 * glowNow }).circle(0, -312, 70).fill({ color: C.light2, alpha: 0.25 + 0.6 * glowNow });
        }
      },
      async complete() {
        sfx.fanfare();
        sparkle(top, 0, -150);
        await tween(s, 500, (q) => s.scale.set(1 + Math.sin(q * Math.PI) * 0.06));
      },
    });
    s.setFilled(0);
    return s;
  }

  async function playHook(_ctx: HookContext): Promise<void> {}

  const F = (k: number) => `${k} ${k === 1 ? 'fuel cell' : 'fuel cells'}`;
  const W = (k: number) => `${k} ${k === 1 ? 'dust puff' : 'dust puffs'}`;
  const S = (k: number) => `${k} ${k === 1 ? 'star' : 'stars'}`;

  function scene(sh: Parameters<StoryKit['write']>[0]): 'gloom' | 'beacon' | 'cheers' {
    if (sh.act === 'compare') return 'cheers';
    if (sh.act === 'separate' || sh.act === 'join-separate') return 'gloom';
    if (sh.act === 'fill' || sh.big || sh.problemType === 'take-from-start-unknown') return 'beacon';
    return sh.numbers.a + sh.numbers.b <= 12 ? 'gloom' : 'beacon';
  }

  const story: StoryKit = {
    write(sh, rng) {
      const { a, b, c = 0 } = sh.numbers;
      switch (scene(sh)) {
        case 'cheers':
          return {
            story: `Sunny has ${S(a)}. Cosmo has ${S(b)}. How many ${sh.problemType === 'compare-fewer' ? 'fewer does Cosmo' : 'more does Sunny'} have?`,
            hint: "Put one of Cosmo's under each of Sunny's. Count the extra ones.",
          };
        case 'gloom':
          if (sh.act === 'join')
            return sh.exact
              ? { story: `The left cloud has ${W(a)}. The right cloud has ${W(b)}. How many cells clear both?`, hint: 'Send one fuel cell to each puff. Count your cells.' }
              : { story: `A cloud has ${W(a)}. ${b} more drift in. How many cells clear them all?`, hint: 'Send one fuel cell to each puff. Count your cells.' };
          if (sh.act === 'join-separate')
            return { story: `A cloud has ${W(a)}. ${b} drift in, then Bolt clears ${c}. How many are left?`, hint: `First ${b} more drift in. Then send ${c} fuel cells.` };
          if (sh.big) return { story: `A cloud has ${W(a)}. Bolt's cells clear ${b}. How many are left?`, hint: `Send ${Math.floor(b / 10)} fuel crates and ${b % 10} cells. Each crate is 10.` };
          return rng() < 0.5
            ? { story: `A cloud has ${W(a)}. Bolt clears ${b} puffs. How many are left?`, hint: `Send ${b} fuel cells. Then count the puffs left.` }
            : { story: `A cloud has ${W(a)}. Bolt clears ${b} of them. How many are left?`, hint: `Send ${b} fuel cells. Then count the puffs left.` };
        default:
          if (sh.act === 'fill') return { story: `Station Luna has ${F(a)}. It needs ${b}. How many more must Bolt bring?`, hint: `Bring fuel cells until the core shows ${b}. The arrow counts what you brought.` };
          if (sh.problemType === 'take-from-start-unknown')
            return { story: `Bolt took ${F(b)} out. Now ${a} are left. How many were there at first?`, hint: `Put back the ${b} that Bolt took out. Then count them all.` };
          if (sh.big) return { story: `Station Luna has ${F(a)}. A lander brings ${b} more. How many does it have now?`, hint: 'Bring everything in. Each fuel crate is 10.' };
          return sh.exact
            ? { story: `Station Luna has ${F(a)}. Bolt adds all ${b} cells. How many does it have now?`, hint: `Bring ${b} in. Then count them all.` }
            : { story: `Station Luna has ${F(a)}. Bolt brings ${b} more. How many does it have now?`, hint: `Bring ${b} in. Then count them all.` };
      }
    },
  };

  return {
    id: 'station-luna',
    story,
    siteFor: (sh) => siteById(scene(sh)),
    nouns: {
      items: {
        unit: { one: 'fuel cell', many: 'fuel cells' },
        cell: { one: 'fuel cell', many: 'fuel cells' },
        bundle: { one: 'fuel crate', many: 'fuel crates' },
        wisp: { one: 'dust puff', many: 'dust puffs' },
        clump: { one: 'clump of ten', many: 'clumps of ten' },
        star: { one: 'star', many: 'stars' },
      },
      hero: 'Sunny',
      friend: 'Cosmo',
      helper: 'Bolt',
      place: 'Station Luna',
    },
    fontFamily: 'Fredoka',
    colors: { bg: C.space, panel: 0x162044, panelBorder: 0x38bdf8, text: 0xffffff, accent: C.cyan, accent2: C.gold, good: C.green, button: 0x2f7de0 },
    copy: {
      title: 'Station Luna Math',
      tagline: 'Power up Station Luna!',
      start: 'Tap to start',
      sandboxPrompt: 'Drag fuel cells to the lamp!',
      siteDone: 'Powered!',
      celebrate: ['Full power!', 'The dust clears!', 'Great teamwork!', 'Station Luna shines!'],
      poke: 'Hands go right through. Send fuel cells!',
    },
    groundY: 600,
    drawBackdrop(w, h) {
      const c = sky(w, h);
      c.addChild(moonDeck(w, 600, h));
      return c;
    },
    createHero,
    itemKinds: ['unit', 'bundle', 'cell', 'wisp', 'clump', 'star'],
    drawItem,
    drawDepot,
    drawBeacon: beaconTower,
    sites,
    createSite,
    playHook,
  };
}
