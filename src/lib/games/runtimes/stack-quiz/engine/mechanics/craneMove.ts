// crane-move: directional-key crane / carrier mechanic with auto-grab and auto-drop.
// Left/Right moves the carrier across Supply <-> Storage/Dam; Down auto-grabs or auto-drops
// with zero grab/release buttons; lowering empty over Storage/Dam picks items back up to fix mistakes.
import { Container, Graphics, Rectangle, Ticker } from 'pixi.js';
import { theme } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { sfx } from '../core/sfx';
import { easeInOutCubic, easeOutBack, easeOutCubic, tween } from '../core/tween';
import {
  type CarrierView,
  type GradeLayer,
  type Observed,
  type Proof,
  type Qty,
  qtyParts,
  type SiteSpec,
  type SiteView,
  type WorldLayer,
} from '../layers/types';
import { label } from '../core/ui';
import { Counter } from '../stack/ui';
import type { Actable } from './guessVerify';

type Kind = 'unit' | 'bundle';

interface Item extends Container {
  kind: Kind;
  where: 'depot' | 'site' | 'moving';
  cell: number;
}

const DEPOT_X = 285;
const SITE_X = 980;
const HERO_HOME = 640;
const DEPOT_CELLS = 12;
const BUNDLE_CELLS = [8, 9, 10, 11];
const value = (k: Kind) => (k === 'bundle' ? 10 : 1);

export class CraneMove extends Container implements Actable {
  readonly depotCounter: Counter;
  readonly siteCounter: Counter;
  readonly movedCounter: Counter;
  site!: SiteView;

  private readonly ground: number;
  private readonly cell: number;
  private readonly itemScale: number;
  private readonly railY: number;
  private readonly minY: number;
  private readonly maxY: number;

  private carrier: CarrierView;
  private cable = new Graphics();
  private guide = new Graphics();
  private fxLayer = new Container();
  private itemLayer = new Container();
  private hintPill = new Container();

  private items: Item[] = [];
  private placed: Record<Kind, Item[]> = { unit: [], bundle: [] };
  private cells: (Item | null)[] = [];
  private mixed = false;
  private moved = 0;
  private startCount = 0;
  private carried: Item | null = null;
  private busy = false;
  private locked = false;

  private carrierX = HERO_HOME;
  private carrierY = 260;
  private lastDrawKey = '';
  private liftToY: number | null = null;
  private rearmUntil = 0;
  private keys = new Set<string>();

  constructor(
    private readonly world: WorldLayer,
    private readonly grade: GradeLayer,
  ) {
    super();
    this.ground = world.groundY;
    this.cell = Math.max(grade.targetPx, 100);
    this.itemScale = (grade.targetPx / 100) * 0.92;
    this.railY = world.crane?.railY ?? 188;
    this.minY = world.crane?.minY ?? 235;
    this.maxY = world.crane?.maxY ?? 545;
    this.carrierY = this.minY + 25;

    const depot = world.drawDepot();
    depot.position.set(DEPOT_X, this.ground - 150);

    const track = world.crane ? world.crane.drawTrack(DESIGN_W) : defaultTrack(DESIGN_W, this.railY);
    this.carrier = world.crane ? world.crane.createCarrier() : defaultCarrier();
    this.carrier.position.set(this.carrierX, this.carrierY);

    this.depotCounter = new Counter(world.drawItem('unit'));
    this.depotCounter.position.set(DEPOT_X, this.ground + 62);
    this.siteCounter = new Counter(world.drawItem('unit'));
    this.siteCounter.position.set(SITE_X - 90, this.ground + 62);
    this.movedCounter = new Counter(carryIcon(), 0x9ef0c8);
    this.movedCounter.position.set(HERO_HOME - 30, this.ground + 62);
    this.movedCounter.visible = false;

    const hintText = world.crane?.controlsHint ?? '← → ↑ ↓ Move Crane  ·  Down = Grab & Drop';
    const hintBg = new Graphics()
      .roundRect(-290, -20, 580, 40, 20)
      .fill({ color: theme.colors.panel, alpha: 0.88 })
      .stroke({ width: 2, color: theme.colors.panelBorder, alpha: 0.7 });
    this.hintPill.addChild(hintBg, label(hintText, 21, 0xffffff));
    this.hintPill.position.set(DESIGN_W / 2, DESIGN_H - 28);

    this.addChild(
      depot,
      this.guide,
      this.itemLayer,
      track,
      this.cable,
      this.carrier,
      this.fxLayer,
      this.depotCounter,
      this.movedCounter,
      this.siteCounter,
      this.hintPill,
    );

    this.eventMode = 'static';
    this.hitArea = new Rectangle(0, 0, DESIGN_W, DESIGN_H);
  }

  setup(spec: SiteSpec, depot: Qty, siteStart: Qty = 0, opts: { showMoved?: boolean; mixed?: boolean } = {}): void {
    this.keys.clear();
    this.busy = false;
    this.liftToY = null;
    this.rearmUntil = 0;
    this.carried = null;
    this.carrier.setCarrying(false);
    this.carrier.setGrabbing(false);
    this.carrierX = HERO_HOME;
    this.carrierY = this.minY + 25;
    this.carrier.position.set(this.carrierX, this.carrierY);
    this.carrier.rotation = 0;

    for (const it of [...this.items]) it.destroy({ children: true });
    this.items = [];
    this.placed = { unit: [], bundle: [] };
    this.moved = 0;
    if (this.site) this.site.destroy({ children: true });
    this.site = this.world.createSite(spec);
    this.site.position.set(SITE_X, this.ground);
    this.site.eventMode = 'static';
    this.site.cursor = 'pointer';
    this.site.hitArea = new Rectangle(-260, -320, 520, 320);
    this.site.on('pointertap', () => {
      if (this.locked || this.busy) return;
      if (this.carried) void this.dropCarriedAtSite();
      else void this.takeOne();
    });
    this.addChildAt(this.site, this.getChildIndex(this.itemLayer));

    this.mixed = opts.mixed ?? (spec.bundleSlots ?? 0) > 0;
    this.depotCounter.setIcon(this.world.drawItem(spec.itemKind));
    this.depotCounter.setParts(this.mixed ? [this.world.drawItem('bundle'), this.world.drawItem(spec.itemKind)] : null);
    this.siteCounter.setIcon(this.world.drawItem(spec.itemKind));
    this.siteCounter.setParts(this.mixed ? [this.world.drawItem('bundle'), this.world.drawItem(spec.itemKind)] : null);
    this.depotCounter.x = this.mixed ? DEPOT_X - 20 : DEPOT_X;
    this.siteCounter.x = this.mixed ? SITE_X - 140 : SITE_X - 90;
    this.movedCounter.visible = !!opts.showMoved;

    this.cells = new Array(DEPOT_CELLS).fill(null);
    const d = qtyParts(depot);
    for (let i = 0; i < d.bundles; i++) this.toCell(this.makeItem('bundle'), -1, false);
    for (let i = 0; i < d.units; i++) this.toCell(this.makeItem('unit'), -1, false);

    const s = qtyParts(siteStart);
    this.startCount = s.units + s.bundles * 10;
    for (let i = 0; i < s.bundles; i++) this.placeInSite(this.makeItem('bundle'), false);
    for (let i = 0; i < s.units; i++) this.placeInSite(this.makeItem('unit'), false);

    this.refresh();
    this.redrawCableAndGuide();
  }

  get depotCount(): number {
    return this.cells.reduce((n, c) => n + (c ? value(c.kind) : 0), 0);
  }

  get siteCount(): number {
    return this.placed.unit.length + this.placed.bundle.length * 10;
  }

  get movedCount(): number {
    return this.moved;
  }

  get isCarrying(): boolean {
    return this.carried !== null;
  }

  get cranePos(): { x: number; y: number } {
    return { x: this.carrierX, y: this.carrierY };
  }

  count(proof: Proof): number {
    return proof === 'site' || proof === 'outcome' ? this.siteCount : proof === 'moved' ? this.moved : this.depotCount;
  }

  snapshot(): Observed {
    return { site: this.siteCount, depot: this.depotCount, moved: this.moved, extra: 0, start: this.startCount };
  }

  pulse(proof: Proof): Promise<void> {
    return (proof === 'site' || proof === 'outcome' ? this.siteCounter : proof === 'moved' ? this.movedCounter : this.depotCounter).pulse();
  }

  lock(on: boolean): void {
    this.locked = on;
    this.hintPill.visible = !on;
    if (on) this.clearKeys();
    this.redrawCableAndGuide();
  }

  clearKeys(): void {
    this.keys.clear();
  }

  onKeyDown(key: string): boolean {
    if (this.locked) return false;
    const norm = key.length === 1 ? key.toLowerCase() : key;
    if (norm === 'ArrowLeft' || norm === 'a' || norm === 'ArrowRight' || norm === 'd' || norm === 'ArrowUp' || norm === 'w' || norm === 'ArrowDown' || norm === 's') {
      this.keys.add(norm);
      if (norm === 'ArrowUp' || norm === 'w' || norm === 'ArrowLeft' || norm === 'a' || norm === 'ArrowRight' || norm === 'd') {
        this.rearmUntil = 0;
        this.liftToY = null;
      }
      return true;
    }
    if (key === ' ') {
      void this.sendOne();
      return true;
    }
    if (key === 'c') {
      void this.sendOne('bundle');
      return true;
    }
    if (key === 'Backspace') {
      void this.takeOne();
      return true;
    }
    return false;
  }

  onKeyUp(key: string): boolean {
    const norm = key.length === 1 ? key.toLowerCase() : key;
    const had = this.keys.delete(norm);
    if (norm === 'ArrowDown' || norm === 's') this.rearmUntil = 0;
    return had;
  }

  /** Click/tap or automated test helper: glide crane to Supply, grab one, glide to Storage, drop. */
  async sendOne(from?: Item | Kind): Promise<void> {
    if (this.busy || this.locked) return;
    if (this.carried) {
      await this.dropCarriedAtSite();
      return;
    }
    const it = typeof from === 'object' ? from : this.lastInDepot(from) ?? (from ? undefined : this.lastInDepot('bundle'));
    if (!it || !this.hasRoom(it.kind)) return;

    this.busy = true;
    this.clearKeys();
    const restY = this.minY + 25;
    await this.glideTo(it.x, restY, 120);
    await this.glideTo(it.x, Math.min(this.maxY, Math.max(430, it.y - 20)), 80);
    this.grabItem(it);
    await this.glideTo(it.x, restY, 70);
    const slot = this.site.slotPlace(this.placed[it.kind].length, it.kind);
    const targetX = SITE_X + slot.x;
    await this.glideTo(targetX, restY, 140);
    await this.glideTo(targetX, Math.min(this.maxY, Math.max(430, this.ground + slot.y - 25)), 80);
    this.dropItemToSite(it);
    await this.glideTo(targetX, restY, 70);
    this.busy = false;
    this.refresh();
  }

  /** Click/tap or automated test helper: glide crane to Storage, grab top item, return to Supply. */
  async takeOne(kind?: Kind): Promise<void> {
    if (this.busy || this.locked) return;
    const k: Kind = kind ?? (this.placed.unit.length ? 'unit' : 'bundle');
    const it = this.placed[k][this.placed[k].length - 1];
    const cell = this.freeCell(k);
    if (!it || cell < 0) return;

    this.busy = true;
    this.clearKeys();
    const restY = this.minY + 25;
    const g = it.getGlobalPosition();
    const localPos = this.toLocal(g);
    await this.glideTo(localPos.x, restY, 120);
    await this.glideTo(localPos.x, Math.min(this.maxY, Math.max(430, localPos.y - 20)), 80);
    this.unplace(it);
    this.moved -= value(it.kind);
    this.attachToHook(it);
    sfx.pop();
    this.refresh();
    await this.glideTo(localPos.x, restY, 70);
    const cellPos = this.cellPos(cell);
    await this.glideTo(cellPos.x, restY, 140);
    await this.glideTo(cellPos.x, Math.min(this.maxY, Math.max(430, cellPos.y - 20)), 80);
    this.carried = null;
    this.carrier.setCarrying(false);
    this.toCell(it, cell, true);
    sfx.thud();
    await this.glideTo(cellPos.x, restY, 70);
    this.busy = false;
    this.refresh();
  }

  private async dropCarriedAtSite(): Promise<void> {
    const it = this.carried;
    if (!it || !this.hasRoom(it.kind) || this.busy || this.locked) return;
    this.busy = true;
    const restY = this.minY + 25;
    const slot = this.site.slotPlace(this.placed[it.kind].length, it.kind);
    const targetX = SITE_X + slot.x;
    await this.glideTo(targetX, restY, 220);
    await this.glideTo(targetX, Math.min(this.maxY, Math.max(430, this.ground + slot.y - 25)), 150);
    this.dropItemToSite(it);
    await this.glideTo(targetX, restY, 130);
    this.busy = false;
    this.refresh();
  }

  private async glideTo(tx: number, ty: number, ms: number): Promise<void> {
    const sx = this.carrierX;
    const sy = this.carrierY;
    const dist = Math.hypot(tx - sx, ty - sy);
    if (dist < 2) return;
    await tween(this, Math.max(20, ms), (p) => {
      this.carrierX = sx + (tx - sx) * p;
      this.carrierY = sy + (ty - sy) * p;
      this.carrier.position.set(this.carrierX, this.carrierY);
      this.redrawCableAndGuide();
    }, easeInOutCubic);
  }

  update(t: Ticker): void {
    this.carrier.tick?.(t.deltaMS);
    this.site?.tick?.(t.deltaMS);

    if (!this.locked && !this.busy) {
      const dt = Math.min(0.05, t.deltaMS / 1000);
      const left = this.keys.has('ArrowLeft') || this.keys.has('a');
      const right = this.keys.has('ArrowRight') || this.keys.has('d');
      const up = this.keys.has('ArrowUp') || this.keys.has('w');
      const down = this.keys.has('ArrowDown') || this.keys.has('s');

      const vx = (right ? 1 : 0) - (left ? 1 : 0);
      this.carrierX = Math.max(125, Math.min(1145, this.carrierX + vx * 560 * dt));

      if (this.liftToY !== null) {
        this.carrierY += (this.liftToY - this.carrierY) * Math.min(1, dt * 14);
        if (Math.abs(this.carrierY - this.liftToY) < 4) {
          this.carrierY = this.liftToY;
          this.liftToY = null;
        }
      } else {
        const vy = (down ? 1 : 0) - (up ? 1 : 0);
        this.carrierY = Math.max(this.minY, Math.min(this.maxY, this.carrierY + vy * 440 * dt));
      }

      this.carrier.position.set(this.carrierX, this.carrierY);
      const targetRot = vx * -0.07;
      this.carrier.rotation += (targetRot - this.carrier.rotation) * Math.min(1, dt * 12);
      this.redrawCableAndGuide();

      const now = performance.now();
      if (now >= this.rearmUntil && this.liftToY === null) {
        this.checkAutoInteract(now);
      }
    } else {
      this.carrier.rotation += (0 - this.carrier.rotation) * 0.2;
      this.redrawCableAndGuide();
    }

    if (this.carried && !this.carried.destroyed) {
      const p = this.toLocal(this.carrier.hook.getGlobalPosition());
      this.carried.position.set(p.x, p.y);
    }
  }

  private checkAutoInteract(now: number): void {
    const inSupply = this.carrierX < 560;
    const inStorage = this.carrierX > 660;

    if (!this.carried && this.carrierY >= 400) {
      if (inSupply) {
        const it = this.nearestInDepot(this.carrierX);
        if (it && this.hasRoom(it.kind)) {
          this.grabItem(it);
          this.rearmUntil = now + 380;
          this.liftToY = Math.max(this.minY, this.carrierY - 95);
          this.refresh();
        }
      } else if (inStorage) {
        const it = this.nearestPlaced(this.carrierX);
        if (it && this.freeCell(it.kind) >= 0) {
          this.unplace(it);
          this.moved -= value(it.kind);
          this.attachToHook(it);
          sfx.pop();
          this.sparkle(this.carrierX, this.carrierY, 8, [theme.colors.accent2, 0xffffff]);
          this.rearmUntil = now + 380;
          this.liftToY = Math.max(this.minY, this.carrierY - 95);
          this.refresh();
        }
      }
    } else if (this.carried && this.carrierY >= 415) {
      if (inStorage && this.hasRoom(this.carried.kind)) {
        this.dropItemToSite(this.carried);
        this.rearmUntil = now + 380;
        this.liftToY = Math.max(this.minY, this.carrierY - 95);
        this.refresh();
      } else if (inSupply && this.freeCell(this.carried.kind) >= 0) {
        const it = this.carried;
        this.carried = null;
        this.carrier.setCarrying(false);
        this.toCell(it, -1, true);
        sfx.thud();
        this.rearmUntil = now + 380;
        this.liftToY = Math.max(this.minY, this.carrierY - 95);
        this.refresh();
      }
    }
  }

  private grabItem(it: Item): void {
    this.releaseCell(it);
    this.attachToHook(it);
    sfx.pop();
    this.sparkle(this.carrierX, this.carrierY, 8, [theme.colors.accent, 0xffffff]);
  }

  private attachToHook(it: Item): void {
    it.where = 'moving';
    it.eventMode = 'none';
    this.itemLayer.addChild(it);
    this.carried = it;
    this.carrier.setCarrying(true);
    this.carrier.setGrabbing(true);
    const p = this.toLocal(this.carrier.hook.getGlobalPosition());
    it.position.set(p.x, p.y);
  }

  private dropItemToSite(it: Item): void {
    this.carried = null;
    this.carrier.setCarrying(false);
    this.carrier.setGrabbing(false);
    this.placeInSite(it, true);
    this.moved += value(it.kind);
    sfx.ding();
  }

  private redrawCableAndGuide(): void {
    const key = `${Math.round(this.carrierX)}:${Math.round(this.carrierY)}:${this.locked ? 1 : 0}:${this.carried ? 1 : 0}`;
    if (key === this.lastDrawKey) return;
    this.lastDrawKey = key;
    this.cable.clear();
    this.guide.clear();
    const isRiver = this.world.crane?.style === 'river';
    if (!isRiver) {
      this.cable.moveTo(this.carrierX, this.railY + 8).lineTo(this.carrierX, this.carrierY - 26).stroke({ width: 5, color: 0xcbd5e1 });
    } else {
      // Subtle water ripple ring under the swimming beaver
      this.guide.ellipse(this.carrierX, this.carrierY + 26, 36, 10).stroke({ width: 2.5, color: 0xbff6ff, alpha: 0.45 });
    }
    if (!this.locked) {
      const targetColor = this.carried ? theme.colors.good : theme.colors.accent;
      this.guide.moveTo(this.carrierX, this.carrierY + 24).lineTo(this.carrierX, this.ground - 18).stroke({ width: 2.5, color: targetColor, alpha: 0.25 });
      this.guide.ellipse(this.carrierX, this.ground - 12, 28, 8).fill({ color: targetColor, alpha: 0.22 });
    }
  }

  private sparkle(x: number, y: number, n = 8, colors = [theme.colors.accent, 0xffffff]): void {
    for (let i = 0; i < n; i++) {
      const sp = new Graphics().star(0, 0, 4, 8, 3).fill(colors[i % colors.length]);
      sp.position.set(x, y);
      this.fxLayer.addChild(sp);
      const a = (i / n) * Math.PI * 2;
      const r = 45 + (i % 3) * 20;
      void tween(sp, 420, (p) => {
        sp.position.set(x + Math.cos(a) * r * p, y + Math.sin(a) * r * p);
        sp.alpha = 1 - p;
      }, easeOutCubic).then(() => !sp.destroyed && sp.destroy());
    }
  }

  // ---- Supply & Storage helpers ----
  private isBundleCell(i: number): boolean {
    return this.mixed && BUNDLE_CELLS.includes(i);
  }

  private freeCell(kind: Kind): number {
    for (let i = 0; i < this.cells.length; i++) if (!this.cells[i] && this.isBundleCell(i) === (kind === 'bundle')) return i;
    return -1;
  }

  private hasRoom(kind: Kind): boolean {
    const cap = kind === 'bundle' ? this.site.spec.bundleSlots ?? 0 : this.site.spec.slots;
    return this.placed[kind].length < cap;
  }

  private cellPos(i: number): { x: number; y: number } {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const gx = Math.min(this.cell, 118);
    return { x: DEPOT_X + (col - 1.5) * gx, y: this.ground - 70 - row * gx };
  }

  private makeItem(kind: Kind): Item {
    const noun = kind === 'bundle' ? 'bundle' : this.site.spec.itemKind;
    const it = this.world.drawItem(noun) as Item;
    it.kind = kind;
    it.where = 'depot';
    it.cell = -1;
    it.scale.set(this.itemScale);
    const pad = this.grade.hitPadPx / this.itemScale;
    it.hitArea = new Rectangle(-50 - pad, -50 - pad, 100 + pad * 2, 100 + pad * 2);
    it.eventMode = 'static';
    it.cursor = 'pointer';
    it.accessible = true;
    it.accessibleTitle = this.world.nouns.items[noun]?.one ?? kind;
    it.on('pointertap', (e) => {
      e.stopPropagation();
      if (this.locked || this.busy) return;
      if (it.where === 'depot') void this.sendOne(it);
      else if (it.where === 'site') void this.takeOne(it.kind);
    });
    this.items.push(it);
    return it;
  }

  private lastInDepot(kind: Kind = 'unit'): Item | undefined {
    for (let i = this.cells.length - 1; i >= 0; i--) if (this.cells[i]?.kind === kind) return this.cells[i]!;
    return undefined;
  }

  private nearestInDepot(x: number): Item | undefined {
    let best: Item | undefined;
    let bestDist = Infinity;
    for (const c of this.cells) {
      if (!c) continue;
      const d = Math.abs(c.x - x);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  private nearestPlaced(x: number): Item | undefined {
    // Prefer unit when close or bundle if none
    const candidates = [...this.placed.unit.slice(-1), ...this.placed.bundle.slice(-1)];
    if (candidates.length === 0) return undefined;
    let best = candidates[0];
    let bestDist = Math.abs(this.toLocal(best.getGlobalPosition()).x - x);
    for (const c of candidates.slice(1)) {
      const d = Math.abs(this.toLocal(c.getGlobalPosition()).x - x);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  private releaseCell(it: Item): void {
    if (it.cell >= 0 && this.cells[it.cell] === it) this.cells[it.cell] = null;
  }

  private toCell(it: Item, cell: number, animate: boolean): void {
    if (cell < 0 || this.cells[cell] || this.isBundleCell(cell) !== (it.kind === 'bundle')) cell = this.freeCell(it.kind);
    if (cell < 0) return;
    this.cells[cell] = it;
    it.cell = cell;
    it.where = 'depot';
    if (it.parent !== this.itemLayer) {
      const g = it.getGlobalPosition();
      this.itemLayer.addChild(it);
      it.position.copyFrom(this.itemLayer.toLocal(g));
    }
    it.scale.set(this.itemScale);
    it.eventMode = 'static';
    const to = this.cellPos(cell);
    if (!animate) it.position.set(to.x, to.y);
    else {
      const fx = it.x, fy = it.y;
      void tween(it, 240, (p) => it.position.set(fx + (to.x - fx) * p, fy + (to.y - fy) * p), easeInOutCubic);
    }
  }

  private placeInSite(it: Item, animate: boolean): void {
    const list = this.placed[it.kind];
    const i = list.length;
    list.push(it);
    it.where = 'site';
    it.cell = -1;
    const g = it.getGlobalPosition();
    this.site.addChild(it);
    it.position.copyFrom(this.site.toLocal(g));
    const slot = this.site.slotPlace(i, it.kind);
    const fx = it.x, fy = it.y;
    const s0 = it.scale.x;
    const s1 = slot.scale;
    if (!animate) {
      it.position.set(slot.x, slot.y);
      it.scale.set(s1);
    } else {
      void tween(it, 240, (p) => {
        it.position.set(fx + (slot.x - fx) * p, fy + (slot.y - fy) * p);
        it.scale.set(s0 + (s1 - s0) * p);
      }, easeOutBack).then(() => this.deliveredAt(slot.x, slot.y));
    }
    this.syncSiteInteractivity();
  }

  private deliveredAt(x: number, y: number): void {
    if (this.destroyed || !this.site || this.site.destroyed) return;
    const ring = new Graphics().circle(0, 0, 34).stroke({ width: 6, color: theme.colors.good, alpha: 0.95 });
    ring.position.set(x, y);
    this.site.addChild(ring);
    void tween(ring, 420, (p) => {
      ring.scale.set(1 + p * 1.4);
      ring.alpha = 1 - p;
    }, easeOutCubic).then(() => !ring.destroyed && ring.destroy());
  }

  private unplace(it: Item): void {
    const list = this.placed[it.kind];
    const i = list.indexOf(it);
    if (i >= 0) list.splice(i, 1);
    const g = it.getGlobalPosition();
    this.itemLayer.addChild(it);
    it.position.copyFrom(this.itemLayer.toLocal(g));
    it.scale.set(this.itemScale);
    this.syncSiteInteractivity();
  }

  private syncSiteInteractivity(): void {
    for (const k of ['unit', 'bundle'] as const) this.placed[k].forEach((p, i, a) => (p.eventMode = i === a.length - 1 ? 'static' : 'none'));
  }

  private refresh(): void {
    const d = this.depotCount;
    const s = this.siteCount;
    const inDepot = this.cells.filter((c): c is Item => !!c);
    this.depotCounter.set(d, { bundles: inDepot.filter((i) => i.kind === 'bundle').length, units: inDepot.filter((i) => i.kind === 'unit').length });
    this.siteCounter.set(s, { bundles: this.placed.bundle.length, units: this.placed.unit.length });
    this.movedCounter.set(Math.max(0, this.moved));
    this.site.setFilled(s);
  }
}

function defaultTrack(w: number, railY: number): Container {
  const c = new Container();
  const g = new Graphics();
  g.rect(40, railY - 10, w - 80, 16).fill(0x334155);
  g.rect(40, railY - 14, w - 80, 5).fill(0x64748b);
  c.addChild(g);
  return c;
}

function defaultCarrier(): CarrierView {
  const c = new Container() as unknown as CarrierView;
  const body = new Graphics()
    .roundRect(-34, -28, 68, 36, 10)
    .fill(0xff8a3d)
    .stroke({ width: 3, color: 0xe2e8f0 });
  const claw = new Graphics();
  const hook = new Container();
  hook.position.set(0, 32);
  const drawClaw = (carrying: boolean) => {
    if (claw.destroyed) return;
    claw.clear();
    const spread = carrying ? 18 : 26;
    claw.moveTo(0, 8).lineTo(-spread, 32).lineTo(-spread + 8, 42).stroke({ width: 5, color: 0x38bdf8 });
    claw.moveTo(0, 8).lineTo(spread, 32).lineTo(spread - 8, 42).stroke({ width: 5, color: 0x38bdf8 });
  };
  drawClaw(false);
  c.addChild(body, claw, hook);
  Object.assign(c, {
    hook,
    setCarrying: (on: boolean) => drawClaw(on),
    setGrabbing: () => {},
  });
  return c;
}

function carryIcon(): Container {
  const c = new Container();
  c.addChild(new Graphics().poly([-40, -14, 10, -14, 10, -34, 44, 0, 10, 34, 10, 14, -40, 14]).fill(0x9ef0c8));
  return c;
}
