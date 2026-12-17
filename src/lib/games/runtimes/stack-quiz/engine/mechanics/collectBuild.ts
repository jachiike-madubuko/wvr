// collect-build: items wait in a depot; the player drags them to a build site (or back), or taps
// one and the hero carries it. Counters show the live value of the depot, the site, and what the
// hero carried this round. Items are singles (`unit`, value 1) or ten-crates (`bundle`, value 10).
// Used directly by the sandbox (stage 01) and wrapped by guess-verify for tasks (stages 02–03).
import { Container, FederatedPointerEvent, Graphics, Rectangle, Ticker } from 'pixi.js';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { theme } from '../block/pack';
import { sfx } from '../core/sfx';
import { easeInOutCubic, easeOutBack, easeOutCubic, tween } from '../core/tween';
import { type GradeLayer, type HeroView, type Observed, type Proof, type Qty, qtyParts, type SiteSpec, type SiteView, type WorldLayer } from '../layers/types';
import { Counter } from '../stack/ui';
import type { Actable } from './guessVerify';

type Kind = 'unit' | 'bundle';

interface Item extends Container {
  kind: Kind;
  where: 'depot' | 'site' | 'moving';
  cell: number;
}

export interface CollectBuildEvents {
  onChange?(depot: number, site: number): void;
  onSiteFull?(): void;
  /** The player tapped a wisp directly (hands pass through it; light is what clears it). */
  onPoke?(): void;
  /** dissolve sites: every wisp is cleared. */
  onCleared?(): void;
}

const DEPOT_X = 285;
const SITE_X = 980;
const HERO_HOME = 640;
const TAP_SLOP = 14;
const DEPOT_CELLS = 12;
/** In mixed mode the top depot row (cells 8–11) holds crates; the two lower rows hold singles. */
const BUNDLE_CELLS = [8, 9, 10, 11];
const value = (k: Kind) => (k === 'bundle' ? 10 : 1);

export class CollectBuild extends Container implements Actable {
  readonly hero: HeroView;
  readonly depotCounter: Counter;
  readonly siteCounter: Counter;
  readonly movedCounter: Counter;
  site!: SiteView;
  private items: Item[] = [];
  private placed: Record<Kind, Item[]> = { unit: [], bundle: [] };
  private cells: (Item | null)[] = [];
  private mixed = false;
  /** dissolve sites: the cloud the player is clearing. `site.slots` is ignored; capacity is the wisps. */
  private dissolve = false;
  private wisps = { bundles: 0, units: 0 };
  private moved = 0;
  private startCount = 0;
  private itemLayer = new Container();
  private dragLayer = new Container();
  private drag: { item: Item; sx: number; sy: number; t: number; moved: boolean; ox: number; oy: number } | null = null;
  private carried: Item | null = null;
  private busy = false;
  private locked = false;
  private readonly cell: number;
  private readonly itemScale: number;
  private readonly ground: number;

  constructor(
    private readonly world: WorldLayer,
    private readonly grade: GradeLayer,
    private readonly events: CollectBuildEvents = {},
  ) {
    super();
    this.ground = world.groundY;
    this.cell = Math.max(grade.targetPx, 100);
    this.itemScale = (grade.targetPx / 100) * 0.92;

    const depot = world.drawDepot();
    depot.position.set(DEPOT_X, this.ground - 150);
    this.hero = world.createHero();
    this.hero.position.set(HERO_HOME, this.ground);

    this.depotCounter = new Counter(world.drawItem('unit'));
    this.depotCounter.position.set(DEPOT_X, this.ground + 62);
    this.siteCounter = new Counter(world.drawItem('unit'));
    this.siteCounter.position.set(SITE_X - 90, this.ground + 62);
    this.movedCounter = new Counter(carryIcon(), 0x9ef0c8);
    this.movedCounter.position.set(HERO_HOME - 30, this.ground + 62);
    this.movedCounter.visible = false;

    this.addChild(depot, this.itemLayer, this.hero, this.depotCounter, this.movedCounter, this.siteCounter, this.dragLayer);

    // The whole mechanic is one hit surface so pointerup always reaches it, wherever it lands.
    this.eventMode = 'static';
    this.hitArea = new Rectangle(0, 0, DESIGN_W, DESIGN_H);
    this.on('globalpointermove', (e) => this.onMove(e));
    this.on('pointerup', (e) => this.onUp(e));
    this.on('pointerupoutside', (e) => this.onUp(e));
    this.on('pointercancel', () => this.cancelDrag());
  }

  /** Swap in a site, fill the depot and the site's starting load. Crates appear only if the site has crate slots. */
  setup(spec: SiteSpec, depot: Qty, siteStart: Qty = 0, opts: { showMoved?: boolean; mixed?: boolean; groups?: number[] } = {}): void {
    this.cancelDrag();
    for (const it of [...this.items]) it.destroy({ children: true });
    this.items = [];
    this.placed = { unit: [], bundle: [] };
    this.moved = 0;
    if (this.site) this.site.destroy({ children: true });
    this.site = this.world.createSite(spec);
    this.site.position.set(SITE_X, this.ground);
    this.site.onPoke = () => this.events.onPoke?.();
    this.addChildAt(this.site, this.getChildIndex(this.itemLayer));

    this.dissolve = spec.mode === 'dissolve';
    this.mixed = opts.mixed ?? (spec.bundleSlots ?? 0) > 0;
    // The ship's counter always shows the parts (lights); a dissolve site's counter shows what is left of the cloud.
    const remain = this.dissolve ? spec.remainKinds ?? { unit: 'unit', bundle: 'bundle' } : { unit: spec.itemKind, bundle: 'bundle' };
    this.depotCounter.setIcon(this.world.drawItem(spec.itemKind));
    this.depotCounter.setParts(this.mixed ? [this.world.drawItem('bundle'), this.world.drawItem(spec.itemKind)] : null);
    this.siteCounter.setIcon(this.world.drawItem(remain.unit));
    this.siteCounter.setParts(this.mixed ? [this.world.drawItem(remain.bundle), this.world.drawItem(remain.unit)] : null);
    this.depotCounter.x = this.mixed ? DEPOT_X - 20 : DEPOT_X;
    this.siteCounter.x = this.mixed ? SITE_X - 140 : SITE_X - 90;
    this.movedCounter.visible = !!opts.showMoved;

    this.cells = new Array(DEPOT_CELLS).fill(null);
    const d = qtyParts(depot);
    for (let i = 0; i < d.bundles; i++) this.toCell(this.makeItem('bundle'), -1, false);
    for (let i = 0; i < d.units; i++) this.toCell(this.makeItem('unit'), -1, false);
    const s = qtyParts(siteStart);
    this.startCount = s.units + s.bundles * 10;
    if (this.dissolve) {
      this.wisps = { bundles: s.bundles, units: s.units };
      this.site.setWisps?.(this.wisps, opts.groups);
    } else {
      this.wisps = { bundles: 0, units: 0 };
      for (let i = 0; i < s.bundles; i++) this.placeInSite(this.makeItem('bundle'), false);
      for (let i = 0; i < s.units; i++) this.placeInSite(this.makeItem('unit'), false);
    }
    this.refresh();
  }

  /** Value in the depot (crates count 10). */
  get depotCount(): number {
    return this.cells.reduce((n, c) => n + (c ? value(c.kind) : 0), 0);
  }
  /** Value on the site (crates count 10). On a dissolve site: what is left of the cloud. */
  get siteCount(): number {
    const placed = this.placed.unit.length + this.placed.bundle.length * 10;
    return this.dissolve ? this.wisps.units + this.wisps.bundles * 10 - placed : placed;
  }
  get movedCount(): number {
    return this.moved;
  }

  /** Design-space centres of depot items (tests and keyboard focus use these). */
  depotPoints(kind?: Kind): { x: number; y: number }[] {
    return this.cells.filter((c): c is Item => !!c && (!kind || c.kind === kind)).map((c) => ({ x: c.x, y: c.y }));
  }

  /** Design-space points of the wisps still floating on a dissolve site (tests tap them). */
  wispPoints(): { x: number; y: number }[] {
    return (this.site.wispPoints?.() ?? []).map((p) => ({ x: this.site.x + p.x, y: this.site.y + p.y }));
  }

  /** Design-space centre of the build site's drop zone. */
  sitePoint(): { x: number; y: number } {
    const z = this.siteZone();
    return { x: z.x + z.width / 2, y: z.y + z.height / 2 };
  }

  /** Actable: the value a proof counter shows. */
  count(proof: Proof): number {
    return proof === 'site' || proof === 'outcome' ? this.siteCount : proof === 'moved' ? this.moved : this.depotCount;
  }

  /** Actable: what the child has done so far (science tasks decide what happened from this). */
  snapshot(): Observed {
    return { site: this.siteCount, depot: this.depotCount, moved: this.moved, extra: 0, start: this.startCount };
  }

  /** Actable: draw the eye to the counter that proves the answer. */
  pulse(proof: Proof): Promise<void> {
    return (proof === 'site' || proof === 'outcome' ? this.siteCounter : proof === 'moved' ? this.movedCounter : this.depotCounter).pulse();
  }

  lock(on: boolean): void {
    this.locked = on;
    if (on) this.cancelDrag();
  }

  /** Hero carries one item from the depot to the site. Default: a single, or a crate if no singles are left. */
  async sendOne(from?: Item | Kind): Promise<void> {
    if (this.busy || this.locked) return;
    const it = typeof from === 'object' ? from : this.lastInDepot(from) ?? (from ? undefined : this.lastInDepot('bundle'));
    if (!it || !this.hasRoom(it.kind)) return;
    this.busy = true;
    this.releaseCell(it);
    it.where = 'moving';
    await this.hero.walkTo(DEPOT_X + 270, this.ground);
    await this.hero.reach();
    sfx.pop();
    this.carried = it;
    this.hero.setCarrying(true);
    await this.hero.walkTo(SITE_X - 300, this.ground);
    await this.hero.reach();
    this.carried = null;
    this.hero.setCarrying(false);
    this.placeInSite(it, true);
    this.moved += value(it.kind);
    this.busy = false;
    this.refresh();
    void this.hero.walkTo(HERO_HOME, this.ground);
  }

  /** Hero carries the last placed item (of a kind) back to the depot. */
  async takeOne(kind?: Kind): Promise<void> {
    if (this.busy || this.locked) return;
    const k: Kind = kind ?? (this.placed.unit.length ? 'unit' : 'bundle');
    const it = this.placed[k][this.placed[k].length - 1];
    const cell = this.freeCell(k);
    if (!it || cell < 0) return;
    this.busy = true;
    this.unplace(it);
    it.where = 'moving';
    await this.hero.walkTo(SITE_X - 300, this.ground);
    await this.hero.reach();
    this.carried = it;
    this.hero.setCarrying(true);
    this.refresh();
    await this.hero.walkTo(DEPOT_X + 270, this.ground);
    await this.hero.reach();
    this.carried = null;
    this.hero.setCarrying(false);
    this.toCell(it, cell, true);
    this.moved -= value(it.kind);
    this.busy = false;
    this.refresh();
    void this.hero.walkTo(HERO_HOME, this.ground);
  }

  update(t: Ticker): void {
    this.hero.tick?.(t.deltaMS);
    this.site?.tick?.(t.deltaMS);
    if (this.carried && !this.carried.destroyed) {
      const p = this.toLocal(this.hero.hand.getGlobalPosition());
      this.carried.position.set(p.x, p.y);
    }
  }

  cancelDrag(): void {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    if (d.item.destroyed) return;
    if (d.item.where === 'site') this.placeInSite(d.item, false);
    else this.toCell(d.item, d.item.cell, false);
    this.refresh();
  }

  // ---- internals -------------------------------------------------------------------------

  private isBundleCell(i: number): boolean {
    return this.mixed && BUNDLE_CELLS.includes(i);
  }

  private freeCell(kind: Kind): number {
    for (let i = 0; i < this.cells.length; i++) if (!this.cells[i] && this.isBundleCell(i) === (kind === 'bundle')) return i;
    return -1;
  }

  private hasRoom(kind: Kind): boolean {
    const cap = this.dissolve ? (kind === 'bundle' ? this.wisps.bundles : this.wisps.units) : kind === 'bundle' ? this.site.spec.bundleSlots ?? 0 : this.site.spec.slots;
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
    it.cursor = 'grab';
    it.accessible = true;
    it.accessibleTitle = this.world.nouns.items[noun]?.one ?? kind;
    it.on('pointerdown', (e) => this.onDown(it, e));
    this.items.push(it);
    return it;
  }

  private lastInDepot(kind: Kind = 'unit'): Item | undefined {
    for (let i = this.cells.length - 1; i >= 0; i--) if (this.cells[i]?.kind === kind) return this.cells[i]!;
    return undefined;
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
      void tween(it, 260, (p) => it.position.set(fx + (to.x - fx) * p, fy + (to.y - fy) * p), easeInOutCubic);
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
      this.site.dissolved?.(i, it.kind);
    } else {
      void tween(it, 300, (p) => {
        it.position.set(fx + (slot.x - fx) * p, fy + (slot.y - fy) * p);
        it.scale.set(s0 + (s1 - s0) * p);
      }, easeOutBack).then(() => {
        this.deliveredAt(slot.x, slot.y);
        if (!it.destroyed && it.where === 'site') this.site.dissolved?.(i, it.kind);
      });
    }
    this.syncSiteInteractivity();
  }

  /** A part has landed in the loading bay: a ring pops out of its slot and a note plays. */
  private deliveredAt(x: number, y: number): void {
    if (this.destroyed || !this.site || this.site.destroyed) return;
    sfx.ding();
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
    if (i >= 0) {
      list.splice(i, 1);
      this.site.restored?.(i, it.kind);
    }
    const g = it.getGlobalPosition();
    this.itemLayer.addChild(it);
    it.position.copyFrom(this.itemLayer.toLocal(g));
    it.scale.set(this.itemScale);
    this.syncSiteInteractivity();
  }

  /** Only the most recently placed item of each kind can leave the site, so slots stay in order. */
  private syncSiteInteractivity(): void {
    for (const k of ['unit', 'bundle'] as const) this.placed[k].forEach((p, i, a) => (p.eventMode = i === a.length - 1 ? 'static' : 'none'));
  }

  private refresh(): void {
    const d = this.depotCount;
    const s = this.siteCount;
    const inDepot = this.cells.filter((c): c is Item => !!c);
    this.depotCounter.set(d, { bundles: inDepot.filter((i) => i.kind === 'bundle').length, units: inDepot.filter((i) => i.kind === 'unit').length });
    this.siteCounter.set(s, this.dissolve
      ? { bundles: this.wisps.bundles - this.placed.bundle.length, units: this.wisps.units - this.placed.unit.length }
      : { bundles: this.placed.bundle.length, units: this.placed.unit.length });
    this.movedCounter.set(Math.max(0, this.moved));
    if (!this.dissolve) this.site.setFilled(this.placed.unit.length + this.placed.bundle.length * 10);
    this.events.onChange?.(d, s);
    if (!this.dissolve && !this.mixed && this.placed.unit.length >= this.site.spec.slots) this.events.onSiteFull?.();
    if (this.dissolve && s === 0 && (this.wisps.units > 0 || this.wisps.bundles > 0)) this.events.onCleared?.();
  }

  private onDown(it: Item, e: FederatedPointerEvent): void {
    if (this.locked || this.busy || this.drag) return;
    const p = this.toLocal(e.global);
    this.drag = { item: it, sx: p.x, sy: p.y, t: performance.now(), moved: false, ox: 0, oy: 0 };
    const g = it.getGlobalPosition();
    const local = this.dragLayer.toLocal(g);
    this.drag.ox = local.x - p.x;
    this.drag.oy = local.y - p.y;
    if (it.where === 'depot') this.releaseCell(it);
    else this.unplace(it);
    this.dragLayer.addChild(it);
    it.position.set(local.x, local.y);
    it.cursor = 'grabbing';
    void tween(it, 120, (q) => it.scale.set(this.itemScale * (1 + 0.15 * q)));
  }

  private onMove(e: FederatedPointerEvent): void {
    const d = this.drag;
    if (!d || d.item.destroyed) return;
    const p = this.toLocal(e.global);
    if (!d.moved && Math.hypot(p.x - d.sx, p.y - d.sy) > TAP_SLOP) d.moved = true;
    d.item.position.set(p.x + d.ox, p.y + d.oy);
  }

  private onUp(e: FederatedPointerEvent): void {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    const it = d.item;
    if (it.destroyed) return;
    it.cursor = 'grab';
    const fromSite = it.where === 'site';
    const p = this.toLocal(e.global);
    const isTap = !d.moved && performance.now() - d.t < 500;

    if (isTap) {
      // Tap: put it back, then let the hero do the carrying.
      if (fromSite) {
        this.placeInSite(it, false);
        this.refresh();
        void this.takeOne(it.kind);
      } else {
        this.toCell(it, it.cell, false);
        this.refresh();
        void this.sendOne(it);
      }
      return;
    }

    const overSite = this.siteZone().contains(p.x, p.y);
    if (fromSite) {
      if (!overSite && this.freeCell(it.kind) >= 0) {
        this.toCell(it, -1, true);
        this.moved -= value(it.kind);
      } else this.placeInSite(it, true);
    } else if (overSite && this.hasRoom(it.kind)) {
      this.placeInSite(it, true);
      this.moved += value(it.kind);
      sfx.pop();
      void this.hero.reach();
    } else {
      this.toCell(it, it.cell, true);
    }
    this.refresh();
  }

  private siteZone(): Rectangle {
    const b = this.site.getBounds();
    const tl = this.toLocal({ x: b.x, y: b.y });
    const br = this.toLocal({ x: b.x + b.width, y: b.y + b.height });
    return new Rectangle(tl.x - 60, tl.y - 80, br.x - tl.x + 120, br.y - tl.y + 120);
  }
}

/** Icon for the "carried this round" counter: a small arrow. */
function carryIcon(): Container {
  const c = new Container();
  c.addChild(new Graphics().poly([-40, -14, 10, -14, 10, -34, 44, 0, 10, 34, 10, 14, -40, 14]).fill(0x9ef0c8));
  return c;
}
