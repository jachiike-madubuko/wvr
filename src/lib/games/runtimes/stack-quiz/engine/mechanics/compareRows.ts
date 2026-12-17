// compare-rows: a fixed top row (the larger amount) and a loose pile (the smaller amount). The player
// drags each pile item into the slot under a top item, or taps it to send it to the next free slot.
// An "Extra" counter shows the top items without a partner; they glow once every pile item is paired.
import { Container, FederatedPointerEvent, Graphics, Rectangle, Ticker } from 'pixi.js';
import { theme } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { sfx } from '../core/sfx';
import { easeInOutCubic, tween } from '../core/tween';
import { label } from '../core/ui';
import type { GradeLayer, HeroView, Proof, WorldLayer } from '../layers/types';
import { Counter } from '../stack/ui';
import type { Actable } from './guessVerify';

interface Piece extends Container {
  slot: number; // -1 = in the pile
  home: { x: number; y: number };
}

const ROW_X = 300;
const TOP_Y = 400;
const SLOT_Y = 505;
const PILE_Y = 598;
const MAX = 12;
const TAP_SLOP = 14;

export class CompareRows extends Container implements Actable {
  readonly hero: HeroView;
  readonly extraCounter: Counter;
  private top: Container[] = [];
  private glows: Graphics[] = [];
  private slots: (Piece | null)[] = [];
  private pieces: Piece[] = [];
  private links = new Graphics();
  private ghosts = new Graphics();
  private layer = new Container();
  private tags = new Container();
  private drag: { p: Piece; sx: number; sy: number; t: number; moved: boolean } | null = null;
  private locked = false;
  private spacing = 66;
  private scaleItem = 0.72;

  constructor(private readonly world: WorldLayer, private readonly grade: GradeLayer) {
    super();
    this.hero = world.createHero();
    this.hero.position.set(1170, world.groundY);
    this.extraCounter = new Counter(extraIcon(), theme.colors.accent2);
    this.extraCounter.position.set(1000, world.groundY + 62);
    const extraTag = label('Extra', 28, theme.colors.text, { stroke: { color: 0x000000, width: 5 } });
    extraTag.anchor.set(0, 0.5);
    extraTag.position.set(1110, world.groundY + 62);
    this.addChild(this.ghosts, this.links, this.tags, this.layer, this.hero, this.extraCounter, extraTag);

    this.eventMode = 'static';
    this.hitArea = new Rectangle(0, 0, DESIGN_W, DESIGN_H);
    this.on('globalpointermove', (e) => this.onMove(e));
    this.on('pointerup', (e) => this.onUp(e));
    this.on('pointerupoutside', (e) => this.onUp(e));
    this.on('pointercancel', () => this.cancelDrag());
  }

  setup(cmp: { top: number; bottom: number; topLabel: string; bottomLabel: string }, kind: string, rng: () => number = Math.random): void {
    this.cancelDrag();
    for (const c of [...this.top, ...this.pieces, ...this.glows]) c.destroy({ children: true });
    this.top = [];
    this.pieces = [];
    this.glows = [];
    this.tags.removeChildren().forEach((c) => c.destroy({ children: true }));
    const n = Math.min(MAX, cmp.top);
    this.spacing = Math.min(80, 720 / Math.max(1, n - 1));
    this.slots = new Array(n).fill(null);

    const tag = (text: string, y: number) => {
      const t = label(text, 32, theme.colors.accent2, { stroke: { color: 0x000000, width: 6 } });
      t.anchor.set(1, 0.5);
      t.position.set(ROW_X - 50, y);
      this.tags.addChild(t);
    };
    tag(cmp.topLabel, TOP_Y);
    tag(cmp.bottomLabel, SLOT_Y);

    this.ghosts.clear();
    for (let i = 0; i < n; i++) {
      const x = this.colX(i);
      const glow = new Graphics().circle(0, 0, 40).fill({ color: theme.colors.accent2, alpha: 0.35 });
      glow.position.set(x, TOP_Y);
      glow.visible = false;
      this.glows.push(glow);
      const it = this.world.drawItem(kind);
      it.scale.set(this.scaleItem);
      it.position.set(x, TOP_Y);
      this.top.push(it);
      this.layer.addChild(glow, it);
      this.ghosts.roundRect(x - 28, SLOT_Y - 40, 56, 80, 10).stroke({ width: 3, color: theme.colors.accent, alpha: 0.4 });
    }

    const m = Math.min(cmp.bottom, n);
    for (let i = 0; i < m; i++) {
      const p = this.world.drawItem(kind) as Piece;
      p.scale.set(this.scaleItem);
      p.slot = -1;
      // Scattered, never lined up: the player does the lining up.
      p.home = { x: ROW_X + 40 + rng() * 640, y: PILE_Y + (rng() - 0.5) * 40 };
      p.position.set(p.home.x, p.home.y);
      p.rotation = (rng() - 0.5) * 0.5;
      // Hit area at least targetPx across, even though the picture is smaller.
      const half = Math.max(50 + this.grade.hitPadPx / this.scaleItem, this.grade.targetPx / 2 / this.scaleItem);
      p.hitArea = new Rectangle(-half, -half, half * 2, half * 2);
      p.eventMode = 'static';
      p.cursor = 'grab';
      p.accessible = true;
      p.accessibleTitle = this.world.nouns.items[kind]?.one ?? kind;
      p.on('pointerdown', (e) => this.onDown(p, e));
      this.pieces.push(p);
      this.layer.addChild(p);
    }
    this.refresh();
  }

  get paired(): number {
    return this.slots.filter(Boolean).length;
  }

  count(_proof: Proof): number {
    return this.top.length - this.paired;
  }

  async pulse(_proof: Proof): Promise<void> {
    this.showGlows(true);
    await this.extraCounter.pulse();
  }

  lock(on: boolean): void {
    this.locked = on;
    if (on) this.cancelDrag();
  }

  /** Tap path / keyboard: send the next pile piece to the first free slot. */
  pairOne(p?: Piece): void {
    if (this.locked) return;
    const piece = p ?? this.pieces.find((x) => x.slot < 0);
    const slot = this.slots.indexOf(null);
    if (!piece || slot < 0) return;
    this.toSlot(piece, slot);
    this.refresh();
  }

  /** Send the last paired piece back to the pile. */
  unpairOne(p?: Piece): void {
    if (this.locked) return;
    const piece = p ?? [...this.slots].reverse().find((x): x is Piece => !!x);
    if (!piece) return;
    this.toPile(piece);
    this.refresh();
  }

  pilePoints(): { x: number; y: number }[] {
    return this.pieces.filter((p) => p.slot < 0).map((p) => ({ x: p.x, y: p.y }));
  }

  slotPoint(i: number): { x: number; y: number } {
    return { x: this.colX(i), y: SLOT_Y };
  }

  update(t: Ticker): void {
    this.hero.tick?.(t.deltaMS);
  }

  cancelDrag(): void {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    if (d.p.destroyed) return;
    if (d.p.slot >= 0) this.toSlot(d.p, d.p.slot);
    else this.toPile(d.p);
  }

  // ---- internals

  private colX(i: number): number {
    return ROW_X + i * this.spacing;
  }

  private toSlot(p: Piece, slot: number): void {
    if (p.slot >= 0 && this.slots[p.slot] === p) this.slots[p.slot] = null;
    this.slots[slot] = p;
    p.slot = slot;
    const fx = p.x, fy = p.y, r0 = p.rotation;
    const tx = this.colX(slot);
    sfx.pop();
    void tween(p, 220, (q) => {
      p.position.set(fx + (tx - fx) * q, fy + (SLOT_Y - fy) * q);
      p.rotation = r0 * (1 - q);
    }, easeInOutCubic);
  }

  private toPile(p: Piece): void {
    if (p.slot >= 0 && this.slots[p.slot] === p) this.slots[p.slot] = null;
    p.slot = -1;
    const fx = p.x, fy = p.y;
    void tween(p, 220, (q) => p.position.set(fx + (p.home.x - fx) * q, fy + (p.home.y - fy) * q), easeInOutCubic);
  }

  private refresh(): void {
    this.links.clear();
    this.slots.forEach((p, i) => {
      if (p) this.links.moveTo(this.colX(i), TOP_Y + 34).lineTo(this.colX(i), SLOT_Y - 36).stroke({ width: 4, color: theme.colors.good, alpha: 0.8 });
    });
    this.extraCounter.set(this.count('extra'));
    this.showGlows(this.pieces.length > 0 && this.pieces.every((p) => p.slot >= 0));
  }

  private showGlows(on: boolean): void {
    this.glows.forEach((g, i) => (g.visible = on && !this.slots[i]));
  }

  private onDown(p: Piece, e: FederatedPointerEvent): void {
    if (this.locked || this.drag) return;
    const pt = this.toLocal(e.global);
    this.drag = { p, sx: pt.x, sy: pt.y, t: performance.now(), moved: false };
    this.layer.addChild(p); // on top
    p.cursor = 'grabbing';
  }

  private onMove(e: FederatedPointerEvent): void {
    const d = this.drag;
    if (!d || d.p.destroyed) return;
    const pt = this.toLocal(e.global);
    if (!d.moved && Math.hypot(pt.x - d.sx, pt.y - d.sy) > TAP_SLOP) d.moved = true;
    if (d.moved) d.p.position.set(pt.x, pt.y);
  }

  private onUp(e: FederatedPointerEvent): void {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    const p = d.p;
    if (p.destroyed) return;
    p.cursor = 'grab';
    if (!d.moved && performance.now() - d.t < 500) {
      if (p.slot >= 0) this.unpairOne(p);
      else this.pairOne(p);
      return;
    }
    const pt = this.toLocal(e.global);
    const nearRow = Math.abs(pt.y - SLOT_Y) < 90;
    if (nearRow) {
      // nearest free slot to where it was dropped
      let best = -1;
      let bestD = Infinity;
      this.slots.forEach((s, i) => {
        const dist = Math.abs(this.colX(i) - pt.x);
        if ((!s || s === p) && dist < bestD) {
          best = i;
          bestD = dist;
        }
      });
      if (best >= 0) this.toSlot(p, best);
      else this.toPile(p);
    } else this.toPile(p);
    this.refresh();
  }
}

function extraIcon(): Container {
  const c = new Container();
  c.addChild(new Graphics().star(0, 0, 5, 40, 18).fill(0xffd23f));
  return c;
}
