// World layer: clover-meadow. Immersed in Weavr's Clover Meadow animal world (Pip, Bramble, Clover, dewdrops, morning mist, acorns).
// Preserves canonical site ids (lamp, relay, beacon, gloom, cheers) and item kinds for contract compatibility.
import type { Container, Graphics, HeroView, HookContext, Kit, SiteSpec, SiteView, StoryKit, WorldLayer } from '../../../engine/layers/types';

const C = {
  skyTop: 0x3a9ae8,
  skyBot: 0xbde9ff,
  sun: 0xffe57f,
  hillBack: 0x4b9e52,
  hillFront: 0x2f7536,
  meadow: 0x4f772d,
  earth: 0x8d6e53,
  bark: 0x5c4028,
  barkLite: 0x7c5838,
  panel: 0x163326,
  panelBorder: 0x48e29a,
  ink: 0x14261c,
  fox: 0xe87b35,
  cream: 0xfdf3e3,
  dew: 0x38d9f5,
  dewLite: 0xbff6ff,
  mist: 0x6b7aa8,
  mist2: 0x8d9bd1,
  mist3: 0xa694d4,
  acorn: 0xf5b400,
  acornCap: 0x6e4726,
  gold: 0xffd23f,
  green: 0x3ddc97,
  clover: 0x34a853,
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

export default function cloverMeadow(kit: Kit): WorldLayer {
  const { Container, Graphics, tween, ease, label, sfx } = kit;

  function fireflies(w: number, h: number, n: number, seed = 23) {
    const c = new Container();
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const list: { g: Graphics; baseY: number; ph: number }[] = [];
    for (let i = 0; i < n; i++) {
      const g = new Graphics().circle(0, 0, 2 + rnd() * 2.5).fill(0xfff5b8);
      const y = 160 + rnd() * (h - 240);
      g.position.set(rnd() * w, y);
      list.push({ g, baseY: y, ph: rnd() * 6.28 });
      c.addChild(g);
    }
    let t = 0;
    return Object.assign(c, {
      tick(dt: number) {
        t += dt;
        for (const m of list) {
          m.g.alpha = 0.35 + 0.55 * Math.sin(t / 750 + m.ph);
          m.g.y = m.baseY + Math.sin(t / 1100 + m.ph) * 8;
        }
      },
    });
  }

  function sky(w: number, h: number) {
    const c = new Container();
    const g = new Graphics().rect(0, 0, w, h).fill(C.skyTop);
    g.rect(0, 170, w, h - 170).fill(C.skyBot);
    g.circle(180, 120, 62).fill({ color: C.sun, alpha: 0.25 }).circle(180, 120, 40).fill(C.sun);
    // Soft clouds
    for (const [cx, cy] of [[420, 110], [820, 95], [1080, 145]]) {
      g.circle(cx, cy, 34).fill({ color: 0xffffff, alpha: 0.88 });
      g.circle(cx - 28, cy + 8, 24).fill({ color: 0xffffff, alpha: 0.85 });
      g.circle(cx + 30, cy + 10, 24).fill({ color: 0xffffff, alpha: 0.85 });
    }
    // Rolling emerald meadow hills
    g.poly([0, 600, 0, 430, 280, 390, 560, 435, 860, 385, 1120, 420, w, 400, w, 600]).fill(C.hillBack);
    g.poly([0, 600, 0, 485, 240, 465, 520, 500, 780, 460, 1060, 495, w, 470, w, 600]).fill(C.hillFront);
    // Oak burrow silhouette on the right
    g.roundRect(1030, 350, 130, 160, 24).fill(C.bark);
    g.circle(1095, 345, 95).fill(0x276330).circle(1035, 370, 68).fill(0x2d7337).circle(1150, 370, 65).fill(0x2d7337);
    g.roundRect(1068, 430, 54, 72, 26).fill(C.ink);
    g.circle(1095, 456, 16).fill({ color: C.gold, alpha: 0.8 });
    // Clover & daisy tufts
    for (const [cx, cy] of [[110, 540], [320, 525], [640, 530], [920, 520]]) {
      g.circle(cx - 8, cy, 10).fill(C.clover).circle(cx + 8, cy, 10).fill(C.clover).circle(cx, cy - 10, 10).fill(C.clover);
      g.circle(cx + 22, cy - 4, 5).fill(0xffffff).circle(cx + 22, cy - 4, 2).fill(C.gold);
    }

    const motes = fireflies(w, 560, 22);
    c.addChild(g, motes);
    return Object.assign(c, { tick: (dt: number) => motes.tick(dt) });
  }

  function meadowGround(w: number, top: number, h: number): Graphics {
    const g = new Graphics();
    g.rect(0, top - 16, w, 16).fill(0x5fa137);
    g.rect(0, top, w, h - top).fill(C.meadow);
    g.rect(0, top + 12, w, h - top - 12).fill({ color: C.earth, alpha: 0.35 });
    for (let x = 24; x < w; x += 68) {
      g.ellipse(x, top + 28 + (x % 3) * 14, 14, 7).fill({ color: 0x9c8266, alpha: 0.55 });
    }
    g.rect(0, top - 4, w, 4).fill({ color: C.green, alpha: 0.55 });
    return g;
  }

  // ---------------------------------------------------------------- Pip (woodland fox hero)
  function createHero(): HeroView {
    const h = new Container() as unknown as HeroView;
    const rig = new Container();
    h.addChild(rig);

    const tail = new Container();
    tail.position.set(-34, -44);
    tail.addChild(
      new Graphics()
        .ellipse(-26, -10, 32, 16)
        .fill(C.fox)
        .circle(-50, -14, 12)
        .fill(C.cream),
    );

    const feet = box(new Graphics(), -36, -24, 72, 24, C.bark, 10);
    const body = box(new Graphics(), -34, -96, 68, 72, C.fox, 12);
    body.roundRect(-20, -82, 40, 44, 10).fill(C.cream);

    const armL = new Container();
    armL.position.set(-34, -86);
    armL.addChild(box(new Graphics(), -16, 0, 14, 46, C.fox, 6).rect(-18, 42, 18, 12).fill(C.bark));
    const armR = new Container();
    armR.position.set(34, -86);
    armR.addChild(box(new Graphics(), 2, 0, 14, 46, C.fox, 6).rect(0, 42, 18, 12).fill(C.bark));

    const head = new Container();
    head.position.set(0, -100);
    const skull = box(new Graphics(), -44, -68, 88, 66, C.fox, 12);
    // Pointed fox ears
    skull.poly([-40, -68, -26, -102, -10, -68]).fill(C.fox).poly([-33, -72, -26, -92, -16, -72]).fill(C.cream);
    skull.poly([10, -68, 26, -102, 40, -68]).fill(C.fox).poly([16, -72, 26, -92, 33, -72]).fill(C.cream);
    // Cream cheeks + nose
    skull.roundRect(-34, -30, 68, 24, 10).fill(C.cream);
    skull.circle(0, -24, 6).fill(C.ink);

    const eyes = new Graphics();
    const drawEyes = (mood: 'open' | 'blink' | 'happy') => {
      if (eyes.destroyed) return;
      eyes.clear();
      if (mood === 'open') {
        eyes.circle(-18, -44, 7).fill(C.ink).circle(18, -44, 7).fill(C.ink);
        eyes.circle(-16, -46, 2.5).fill(0xffffff).circle(20, -46, 2.5).fill(0xffffff);
      } else if (mood === 'blink') {
        eyes.rect(-25, -45, 14, 4).fill(C.ink).rect(11, -45, 14, 4).fill(C.ink);
      } else {
        eyes.arc(-18, -40, 8, Math.PI, 0).stroke({ width: 4, color: C.ink }).arc(18, -40, 8, Math.PI, 0).stroke({ width: 4, color: C.ink });
      }
    };
    drawEyes('open');
    head.addChild(skull, eyes);

    const hand = new Container();
    hand.position.set(0, -220);
    const bubble = new Container();
    bubble.addChild(new Graphics().circle(0, 0, 30).fill(0xffffff).circle(-26, 34, 8).fill(0xffffff), label('?', 40, C.ink));
    bubble.position.set(62, -220);
    bubble.visible = false;

    rig.addChild(tail, feet, armL, armR, body, head, hand, bubble);

    let t = 0;
    let blinkAt = 2400;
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
        tail.rotation = Math.sin(t / 280) * 0.16;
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
          rig.y = -Math.abs(Math.sin(p * Math.PI * 6)) * 5;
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

  // ---------------------------------------------------------------- items (100x100 box)
  function dewdrop(): Graphics {
    const g = new Graphics();
    g.poly([0, -38, 26, 6, 0, 38, -26, 6]).fill(C.dew);
    g.circle(0, 12, 24).fill(C.dew).stroke({ width: 3, color: C.dewLite });
    g.circle(-7, 2, 7).fill({ color: 0xffffff, alpha: 0.85 });
    return g;
  }

  function basket(): Graphics {
    const g = box(new Graphics(), -44, -36, 82, 72, 0xb8864b, 12);
    g.rect(-38, -30, 70, 60).fill(0x7d582d);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) g.circle(-30 + i * 15, -14 + r * 28, 6).fill(C.dewLite);
    return g;
  }

  function mistPuff(tint: number): Graphics {
    const g = new Graphics();
    g.circle(0, 4, 28).fill({ color: tint, alpha: 0.88 });
    g.circle(-18, 10, 20).fill({ color: tint, alpha: 0.84 });
    g.circle(18, 10, 20).fill({ color: tint, alpha: 0.84 });
    g.circle(2, -12, 20).fill({ color: shade(tint, 1.2), alpha: 0.8 });
    return g;
  }

  function mistCloud(): Graphics {
    const g = new Graphics();
    g.circle(0, 0, 44).fill({ color: C.mist, alpha: 0.94 });
    g.circle(-30, 12, 30).fill({ color: C.mist, alpha: 0.92 });
    g.circle(30, 12, 30).fill({ color: C.mist, alpha: 0.92 });
    g.circle(0, -26, 30).fill({ color: C.mist2, alpha: 0.85 });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) g.circle(-32 + i * 16, -6 + r * 22, 4).fill({ color: 0xe6f0ff, alpha: 0.78 });
    return g;
  }

  function acorn(): Graphics {
    const g = new Graphics();
    g.ellipse(0, 12, 24, 28).fill(C.acorn).stroke({ width: 3, color: 0xffe69a });
    g.ellipse(0, -14, 28, 14).fill(C.acornCap);
    g.rect(-3, -34, 6, 14).fill(C.bark);
    g.circle(-8, 8, 5).fill({ color: 0xffffff, alpha: 0.65 });
    return g;
  }

  const drawers: Record<string, () => Graphics> = {
    unit: dewdrop,
    cell: dewdrop,
    bundle: basket,
    wisp: () => mistPuff(C.mist2),
    clump: mistCloud,
    star: acorn,
  };

  function drawItem(kind: string): Container {
    const c = new Container();
    c.addChild((drawers[kind] ?? dewdrop)());
    return c;
  }

  function beaconTower(lit: number): Container & { setLit(v: number): void } {
    const c = new Container() as Container & { setLit(v: number): void };
    const glow = new Graphics().ellipse(0, -210, 150, 190).fill({ color: C.gold, alpha: 0.5 });
    const g = new Graphics();
    box(g, -56, -24, 112, 24, C.bark, 12);
    box(g, -36, -150, 72, 126, C.barkLite, 10);
    g.roundRect(-24, -138, 48, 96, 16).fill(C.ink);
    box(g, -48, -176, 96, 26, C.clover, 10);
    g.circle(0, -214, 34).fill(C.bark);
    const lamp = new Graphics().circle(0, -214, 24).fill(C.gold).circle(0, -214, 11).fill({ color: 0xffffff, alpha: 0.9 });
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
    // Cozy woodland hollow log / burrow depot
    box(g, -254, -246, 508, 396, C.barkLite, 14);
    g.roundRect(-236, -228, 472, 360, 22).fill(0x281b12);
    // Clover roof trim
    g.ellipse(0, -246, 260, 28).fill(C.clover);
    box(g, -254, 134, 508, 20, C.bark, 12);
    g.circle(-205, 144, 5).fill(C.green).circle(205, 144, 5).fill(C.green);
    // Wooden ramp toward meadow
    g.poly([254, 110, 330, 154, 254, 154]).fill(C.earth).poly([254, 110, 330, 154, 322, 154, 254, 118]).fill(shade(C.earth, 1.2));
    c.addChild(g);
    return c;
  }

  const sites: SiteSpec[] = [
    { id: 'lamp', name: 'Sun Leaf', itemKind: 'cell', slots: 8 },
    { id: 'relay', name: 'Moss Bowl', itemKind: 'cell', slots: 6 },
    { id: 'beacon', name: 'Meadow Hollow', itemKind: 'cell', slots: 20, bundleSlots: 9, role: 'story' },
    { id: 'gloom', name: 'Morning Mist', itemKind: 'cell', slots: 20, bundleSlots: 9, role: 'story', mode: 'dissolve', remainKinds: { unit: 'wisp', bundle: 'clump' } },
    { id: 'cheers', name: 'Acorn Lineup', itemKind: 'star', slots: 12, role: 'story' },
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

  function sparkle(parent: Container, x: number, y: number, n = 14, colors = [C.gold, C.dewLite]): void {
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
      base.roundRect(-238, -248, 492, 232, 18).fill({ color: C.bark, alpha: 0.72 });
      box(base, -250, -16, 520, 22, C.earth, 12);
      box(base, -248, -250, 12, 234, C.bark, 6);
      box(base, -60, -250, 10, 234, C.bark, 6);
      box(base, 256, -250, 12, 234, C.bark, 6);
      box(base, -60, -306, 120, 40, C.clover, 10);
      base.ellipse(0, -312, 54, 22).fill(C.green);
    } else if (spec.mode === 'dissolve') {
      base.roundRect(-250, -312, 520, 296, 30).fill({ color: 0x26354d, alpha: 0.35 }).stroke({ width: 3, color: C.mist2, alpha: 0.45 });
      box(base, -250, -16, 520, 22, C.earth, 12);
    } else {
      box(base, -180, -16, 360, 22, C.earth, 12);
      if (spec.id === 'relay') {
        box(base, -150, -150, 14, 134, C.bark, 6);
        box(base, 136, -150, 14, 134, C.bark, 6);
      }
    }
    if (spec.mode !== 'dissolve') {
      for (let i = 0; i < spec.slots; i++) {
        const p = place(i, 'unit');
        const r = 44 * p.scale;
        ghosts.roundRect(p.x - r, p.y - r, r * 2, r * 2, 10).stroke({ width: 3, color: C.dewLite, alpha: 0.55 });
      }
      for (let i = 0; i < (spec.bundleSlots ?? 0); i++) {
        const p = place(i, 'bundle');
        const r = 46 * p.scale;
        ghosts.roundRect(p.x - r, p.y - r, r * 2, r * 2, 8).stroke({ width: 3, color: C.gold, alpha: 0.65 });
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
        for (let i = 0; i < spec.slots; i++) lights.circle(-150 + (300 / Math.max(1, spec.slots - 1)) * i, -5, 6).fill(i < value ? C.green : 0x3a4a3e);
      },
      setWisps(load: { bundles: number; units: number }, groups?: number[]) {
        layer.removeChildren().forEach((c) => c.destroy({ children: true }));
        wisps.unit = [];
        wisps.bundle = [];
        const tint = (i: number) => (groups && groups.length > 1 && i >= groups[0] ? C.mist3 : C.mist2);
        const make = (kind: 'unit' | 'bundle', i: number) => {
          const p = place(i, kind);
          const w = new Container() as Wisp;
          w.addChild(kind === 'bundle' ? mistCloud() : mistPuff(tint(i)));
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
        sparkle(top, w.x, w.y, 6, [C.dew, C.dewLite]);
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
          glow.clear().ellipse(0, -150, 300, 190).fill({ color: C.dew, alpha: 0.25 * glowNow }).circle(0, -312, 70).fill({ color: C.gold, alpha: 0.25 + 0.6 * glowNow });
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

  const D = (k: number) => `${k} ${k === 1 ? 'dewdrop' : 'dewdrops'}`;
  const M = (k: number) => `${k} ${k === 1 ? 'mist puff' : 'mist puffs'}`;
  const A = (k: number) => `${k} ${k === 1 ? 'acorn' : 'acorns'}`;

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
            story: `Bramble has ${A(a)}. Clover has ${A(b)}. How many ${sh.problemType === 'compare-fewer' ? 'fewer does Clover' : 'more does Bramble'} have?`,
            hint: "Put one of Clover's under each of Bramble's. Count the extra ones.",
          };
        case 'gloom':
          if (sh.act === 'join')
            return sh.exact
              ? { story: `The left mist has ${M(a)}. The right mist has ${M(b)}. How many drops clear both?`, hint: 'Send one dewdrop to each puff. Count your dewdrops.' }
              : { story: `A mist has ${M(a)}. ${b} more drift in. How many drops clear them all?`, hint: 'Send one dewdrop to each puff. Count your dewdrops.' };
          if (sh.act === 'join-separate')
            return { story: `A mist has ${M(a)}. ${b} drift in, then Pip clears ${c}. How many are left?`, hint: `First ${b} more drift in. Then send ${c} dewdrops.` };
          if (sh.big) return { story: `A mist has ${M(a)}. Pip's drops clear ${b}. How many are left?`, hint: `Send ${Math.floor(b / 10)} baskets and ${b % 10} dewdrops. Each basket is 10.` };
          return rng() < 0.5
            ? { story: `A mist has ${M(a)}. Pip clears ${b} puffs. How many are left?`, hint: `Send ${b} dewdrops. Then count the puffs left.` }
            : { story: `A mist has ${M(a)}. Pip clears ${b} of them. How many are left?`, hint: `Send ${b} dewdrops. Then count the puffs left.` };
        default:
          if (sh.act === 'fill') return { story: `The hollow has ${D(a)}. It needs ${b}. How many more must Pip bring?`, hint: `Bring dewdrops until the hollow shows ${b}. The arrow counts what you brought.` };
          if (sh.problemType === 'take-from-start-unknown')
            return { story: `Pip took ${D(b)} out. Now ${a} are left. How many were there at first?`, hint: `Put back the ${b} that Pip took out. Then count them all.` };
          if (sh.big) return { story: `The hollow has ${D(a)}. A breeze brings ${b} more. How many does it have now?`, hint: 'Bring everything in. Each basket is 10.' };
          return sh.exact
            ? { story: `The hollow has ${D(a)}. Pip adds all ${b} drops. How many does it have now?`, hint: `Bring ${b} in. Then count them all.` }
            : { story: `The hollow has ${D(a)}. Pip brings ${b} more. How many does it have now?`, hint: `Bring ${b} in. Then count them all.` };
      }
    },
  };

  return {
    id: 'clover-meadow',
    story,
    siteFor: (sh) => siteById(scene(sh)),
    nouns: {
      items: {
        unit: { one: 'dewdrop', many: 'dewdrops' },
        cell: { one: 'dewdrop', many: 'dewdrops' },
        bundle: { one: 'basket', many: 'baskets' },
        wisp: { one: 'mist puff', many: 'mist puffs' },
        clump: { one: 'mist cloud', many: 'mist clouds' },
        star: { one: 'acorn', many: 'acorns' },
      },
      hero: 'Bramble',
      friend: 'Clover',
      helper: 'Pip',
      place: 'Clover Meadow',
    },
    fontFamily: 'Fredoka',
    colors: { bg: 0x1a4331, panel: C.panel, panelBorder: C.panelBorder, text: 0xffffff, accent: C.dew, accent2: C.gold, good: C.green, button: 0x2ca573 },
    copy: {
      title: 'Clover Meadow Math',
      tagline: 'Help Pip gather dewdrops!',
      start: 'Tap to start',
      sandboxPrompt: 'Drag dewdrops to the leaf!',
      siteDone: 'All set!',
      celebrate: ['Fresh dewdrops!', 'The mist clears!', 'Great teamwork!', 'Meadow shines!'],
      poke: 'Paws go right through. Send dewdrops!',
    },
    groundY: 600,
    drawBackdrop(w, h) {
      const c = sky(w, h);
      c.addChild(meadowGround(w, 600, h));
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
