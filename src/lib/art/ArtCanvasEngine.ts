/**
 * ArtCanvasEngine: pure state for the paint-bucket art block.
 * No DOM. A view (PaintBucketBlock) subscribes and renders; fills change attributes only,
 * so keyboard focus is never destroyed by a re-render.
 */

export const BLANK = "#fffdf8";

export type ValidationMode = "free-expression" | "guided-match";

export type Region = {
  id: string;
  label: string;
  tag: "polygon" | "path" | "rect" | "circle" | "ellipse";
  attrs: Record<string, string>;
  defaultFill?: string;
  targetColor?: string;
  hintText?: string;
  labelCoords?: { x: number; y: number };
};

export type ArtworkSchema = {
  id: string;
  title: string;
  viewBox: string;
  validationMode: ValidationMode;
  regions: Region[];
  inkPaths?: string[];
  minFills?: number;
};

export type Swatch = { id: string; label: string; hex: string };

export type RegionState = { fill: string; targetColor: string | null };

export type FillEvent = {
  kind: "fill" | "undo" | "reset";
  regionId: string | null;
  previousFill: string | null;
  newFill: string | null;
  attempts: number;
  elapsedSec: number;
};

export type CompleteEvent = {
  artworkId: string;
  totalAttempts: number;
  durationSec: number;
  finalState: Record<string, RegionState>;
};

type Action = { regionId: string; previousFill: string; newFill: string };

export type EngineOptions = {
  schema: ArtworkSchema;
  palette: Swatch[];
  initialFills?: Record<string, string>;
  now?: () => number;
  onRegionFill?: (event: FillEvent) => void;
  onComplete?: (event: CompleteEvent) => void;
};

export class ArtCanvasEngine {
  readonly schema: ArtworkSchema;
  readonly palette: Swatch[];
  private states = new Map<string, RegionState>();
  private history: Action[] = [];
  private listeners = new Set<() => void>();
  private selected: string;
  private attemptCount = 0;
  private completed = false;
  private readonly startedAt: number;
  private readonly now: () => number;
  private onRegionFill: (event: FillEvent) => void;
  private onComplete: (event: CompleteEvent) => void;

  constructor({ schema, palette, initialFills, now, onRegionFill, onComplete }: EngineOptions) {
    if (!palette.length) throw new Error("ArtCanvasEngine needs at least one swatch.");
    this.schema = schema;
    this.palette = palette;
    this.now = now ?? Date.now;
    this.startedAt = this.now();
    this.onRegionFill = onRegionFill ?? (() => {});
    this.onComplete = onComplete ?? (() => {});
    this.selected = palette[0].hex;
    for (const region of schema.regions) {
      this.states.set(region.id, {
        fill: initialFills?.[region.id] ?? region.defaultFill ?? BLANK,
        targetColor: region.targetColor ?? null,
      });
    }
    // Restored artwork that is already complete must not fire onComplete again.
    this.completed = this.isComplete();
  }

  /** Swap telemetry callbacks without rebuilding the engine (a view re-renders with new closures). */
  setHandlers({ onRegionFill, onComplete }: Pick<EngineOptions, "onRegionFill" | "onComplete">): void {
    this.onRegionFill = onRegionFill ?? (() => {});
    this.onComplete = onComplete ?? (() => {});
  }

  get selectedColor(): string {
    return this.selected;
  }
  get attempts(): number {
    return this.attemptCount;
  }
  get canUndo(): boolean {
    return this.history.length > 0;
  }
  get done(): boolean {
    return this.completed;
  }
  get filledCount(): number {
    let count = 0;
    for (const r of this.schema.regions) {
      if (!same(this.fillOf(r.id), r.defaultFill ?? BLANK)) count += 1;
    }
    return count;
  }

  fillOf(regionId: string): string {
    return this.states.get(regionId)?.fill ?? BLANK;
  }

  /** Current fills keyed by region id; safe to JSON-serialize for persistence. */
  fills(): Record<string, string> {
    return Object.fromEntries(Array.from(this.states, ([id, s]) => [id, s.fill]));
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  selectColor(hex: string): void {
    if (this.selected === hex) return;
    this.selected = hex;
    this.notify();
  }

  fillRegion(regionId: string): void {
    const current = this.states.get(regionId);
    if (!current || current.fill === this.selected) return;
    const previousFill = current.fill;
    this.history.push({ regionId, previousFill, newFill: this.selected });
    this.attemptCount += 1;
    this.states.set(regionId, { ...current, fill: this.selected });
    if (!this.isComplete()) this.completed = false;
    this.emit("fill", regionId, previousFill, this.selected);
    this.notify();
    this.evaluateCompletion();
  }

  undo(): void {
    const last = this.history.pop();
    if (!last) return;
    const current = this.states.get(last.regionId);
    if (!current) return;
    this.states.set(last.regionId, { ...current, fill: last.previousFill });
    this.completed = this.isComplete();
    this.emit("undo", last.regionId, last.newFill, last.previousFill);
    this.notify();
  }

  /** Back to blank. Attempts and the clock keep running so telemetry is not lost. */
  reset(): void {
    this.history = [];
    this.completed = false;
    for (const region of this.schema.regions) {
      this.states.set(region.id, {
        fill: region.defaultFill ?? BLANK,
        targetColor: region.targetColor ?? null,
      });
    }
    this.emit("reset", null, null, null);
    this.notify();
  }

  isComplete(): boolean {
    const states = Array.from(this.states.values());
    if (this.schema.validationMode === "guided-match") {
      return states.every((s) => !s.targetColor || same(s.fill, s.targetColor));
    }
    const target = Math.min(this.schema.minFills ?? 1, this.schema.regions.length);
    return this.filledCount >= target;
  }

  private evaluateCompletion(): void {
    if (this.completed || !this.isComplete()) return;
    this.completed = true;
    this.onComplete({
      artworkId: this.schema.id,
      totalAttempts: this.attemptCount,
      durationSec: this.elapsedSec(),
      finalState: Object.fromEntries(this.states),
    });
  }

  private emit(kind: FillEvent["kind"], regionId: string | null, previousFill: string | null, newFill: string | null) {
    this.onRegionFill({ kind, regionId, previousFill, newFill, attempts: this.attemptCount, elapsedSec: this.elapsedSec() });
  }

  private elapsedSec(): number {
    return Math.round((this.now() - this.startedAt) / 1000);
  }

  private notify(): void {
    for (const listener of Array.from(this.listeners)) listener();
  }
}

function same(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}
