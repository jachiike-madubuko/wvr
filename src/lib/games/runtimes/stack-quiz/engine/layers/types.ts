// The public contract between the engine and library layers (see _factory/layer-contract.md).
// Layers import ONLY types from this file. Runtime classes reach them through `Kit`, so a layer
// never resolves 'pixi.js' itself and the library stays engine-agnostic on disk.
import type { Container, FillGradient, Graphics, Text, TextStyleOptions } from 'pixi.js';

export type { Container, FillGradient, Graphics, Text };

export interface Kit {
  Container: typeof Container;
  FillGradient: typeof FillGradient;
  Graphics: typeof Graphics;
  Text: typeof Text;
  /** Runs fn(progress 0..1) over ms. Resolves early (silently) if `owner` is destroyed. */
  tween(owner: Container, ms: number, fn: (p: number) => void, ease?: (t: number) => number): Promise<void>;
  wait(owner: Container, ms: number): Promise<void>;
  ease: {
    linear(t: number): number;
    outCubic(t: number): number;
    inOutCubic(t: number): number;
    outBack(t: number): number;
  };
  /** Centered label in the world's font. */
  label(text: string, size: number, fill?: number | string, extra?: Partial<TextStyleOptions>): Text;
  sfx: { tap(): void; pop(): void; whoosh(): void; correct(): void; fanfare(): void; thud(): void };
}

export interface WorldColors {
  bg: number;
  panel: number;
  panelBorder: number;
  text: number;
  accent: number;
  accent2: number;
  good: number;
  button: number;
}

/** A display object that animates every frame. */
export interface Ticking {
  tick?(dtMs: number): void;
}

/** The main character. Every action is awaitable and resolves early if the hero is destroyed. */
export interface HeroView extends Container, Ticking {
  /** Carry point in hero-local coordinates. The engine reparents a carried item here. */
  readonly hand: Container;
  /** Starting a new walk cancels the previous one (its promise resolves where it stopped). */
  walkTo(x: number, y: number): Promise<void>;
  /** Short reach/grab gesture (used for both pick up and place). */
  reach(): Promise<void>;
  /** Arms up while something is in `hand`. */
  setCarrying(on: boolean): void;
  celebrate(): Promise<void>;
  think(): Promise<void>;
  wave(): Promise<void>;
}

export interface SiteSpec {
  id: string;
  name: string;
  /** Which `items` kind fills this site's single slots. */
  itemKind: string;
  /** Single-item slots. */
  slots: number;
  /** Ten-crate (`bundle`) slots, for quantities above 20. 0 or absent = singles only. */
  bundleSlots?: number;
  /**
   * `fill` (default): delivered parts build up on the site. `dissolve`: the site starts with a cloud of
   * wisps; every delivered part clears one wisp (a crate clears a clump of ten). Nothing is ever hit.
   */
  mode?: 'fill' | 'dissolve';
  /** `build` sites (default) serve free build and calibration; `story` sites only host story problems. */
  role?: 'build' | 'story';
  /** dissolve only: how many single wisps (leaves, …) the free-play version starts with. */
  sandboxLoad?: number;
  /** dissolve only: item kinds drawn on the counter for what is left (`unit` = a wisp, `bundle` = a clump of ten). */
  remainKinds?: { unit: string; bundle: string };
}

export interface SlotPlace {
  x: number;
  y: number;
  /** Scale applied to an item (drawn in a 100×100 box) placed in this slot. */
  scale: number;
}

/** A build site that visibly fills slot by slot. The engine owns the placed item objects. */
export interface SiteView extends Container, Ticking {
  readonly spec: SiteSpec;
  /** Where item i of a kind sits, in site-local coordinates. Slots fill in index order per kind. */
  slotPlace(i: number, kind?: 'unit' | 'bundle'): SlotPlace;
  /** Visual state for n filled slots (lights, glow, progress). Never draws the items themselves. */
  setFilled(n: number): void;
  /** Plays when the site is full. */
  complete(): Promise<void>;
  /** dissolve sites: set the cloud (clumps of ten and single wisps); `groups` splits the singles into tinted groups. */
  setWisps?(load: { bundles: number; units: number }, groups?: number[]): void;
  /** dissolve sites: where the wisps still floating are, in site-local coordinates (tests tap them). */
  wispPoints?(): { x: number; y: number }[];
  /** dissolve sites: a part has landed on slot i; clear the wisp (or clump) there. */
  dissolved?(i: number, kind: 'unit' | 'bundle'): void;
  /** dissolve sites: a part was taken back from slot i; the wisp returns. */
  restored?(i: number, kind: 'unit' | 'bundle'): void;
  /** Set by the engine: call when the player taps a wisp directly (hands pass through; light is what works). */
  onPoke?: () => void;
}

export interface HookContext {
  /** Full design-space (1280×720) container the hook draws into. */
  stage: Container;
  w: number;
  h: number;
  /** Show a caption and read it aloud (if sound is on). */
  caption(text: string): void;
  /** False once the player skipped or the block was destroyed. Check after every await. */
  alive(): boolean;
}

export interface WorldCopy {
  title: string;
  tagline: string;
  start: string;
  /** Sandbox instruction. No numbers. */
  sandboxPrompt: string;
  siteDone: string;
  celebrate: string[];
  /** Said when the player taps a wisp directly (dissolve worlds): hands pass through; light works. */
  poke?: string;
}

/** How the world names things, so a standard can write stories without knowing the theme. */
export interface WorldNouns {
  /** Per item kind: singular and plural ("energy cell", "energy cells"). Must cover 'unit' and 'bundle'. */
  items: Record<string, { one: string; many: string }>;
  /** The two characters stories are about (Nova, Remy) and the helper who does the work on screen (Bolt). */
  hero: string;
  friend: string;
  helper: string;
  /** Where single parts live ("the Cargo Bay") for stories that need a place. */
  place: string;
}

/** What a standard decided about one problem: its numbers and situation. The world words it and hosts it. */
export interface StoryShape {
  blockId: string;
  problemType: string;
  act: Act;
  numbers: { a: number; b: number; c?: number };
  big: boolean;
  exact?: boolean;
}

/** The world's words for problems. Sentences ≤ the grade's `maxWords`; numerals, no equations. */
export interface StoryKit {
  write(shape: StoryShape, rng: () => number): { story: string; hint: string };
}

export interface CarrierView extends Container, Ticking {
  /** Local attachment point where a grabbed item is reparented. */
  readonly hook: Container;
  setCarrying(on: boolean): void;
  setGrabbing(on: boolean): void;
}

export interface CraneArt {
  style: 'gantry' | 'river';
  railY: number;
  minY: number;
  maxY: number;
  drawTrack(w: number): Container;
  createCarrier(): CarrierView;
  controlsHint?: string;
}

export interface WorldLayer extends Ticking {
  id: string;
  nouns: WorldNouns;
  /** How problems are worded in this world. */
  story: StoryKit;
  /** Which scene hosts a problem (a fill site, a dissolve site, or the compare rows' site). */
  siteFor(shape: StoryShape): SiteSpec;
  fontFamily: string;
  colors: WorldColors;
  copy: WorldCopy;
  /** Full-screen backdrop. The ground line (where hero, depot, and sites stand) is `groundY`. */
  drawBackdrop(w: number, h: number): Container & Ticking;
  groundY: number;
  createHero(): HeroView;
  /** Item kinds this world can draw. Must include 'unit' and 'bundle' (one group of ten). */
  itemKinds: string[];
  /** Draws one item centered at 0,0 inside a 100×100 box. */
  drawItem(kind: string): Container;
  /** Supply depot (where items wait), centered at 0,0, ~480×300. Purely decorative. */
  drawDepot(): Container;
  sites: SiteSpec[];
  createSite(spec: SiteSpec): SiteView;
  /** Optional: a tower or similar that shows how far the whole game has come. `lit` 0–1. */
  drawBeacon?(lit: number): Container & { setLit(lit: number): void };
  /** Optional: custom crane/carrier visuals for the `crane-move` mechanic. */
  crane?: CraneArt;
  /** Set false when `playHook` is a no-op so the title screen hides "Watch intro". */
  hasHook?: boolean;
  playHook(ctx: HookContext): Promise<void>;
}

/** Delivery parameters (grade layer). */
export interface GradeLayer {
  id: string;
  targetPx: number;
  hitPadPx: number;
  textPx: number;
  maxWords: number;
  readAloud: 'auto' | 'button' | 'off';
  hintAfterMisses: number;
  showAfterMisses: number;
  tasksPerBlock: number;
  concreteMax: number;
  guessInput: 'dial' | 'pad' | 'choices';
}

/** Standard layer (stage 03). The standard owns the math; the world only lends it words. */
export interface Block {
  id: string;
  /** Kid-facing title. */
  title: string;
  skillTag: string;
  problemType: string;
  unlockAfter: string | null;
  /** First-try correct answers (of `tasksPerBlock`) that count as mastered. */
  tasksToMaster: number;
}

/**
 * How a story is acted out. Numbers are abstract (a, b, c); the act says what they mean:
 * join a+b (start, change or put-back) · separate a−b · fill b−a (start, target) ·
 * compare a−b (larger, smaller) · join-separate a+b−c.
 */
export type Act = 'join' | 'separate' | 'fill' | 'compare' | 'join-separate' | 'observe';

/** What the child has done in the scene, as the mechanic's counters show it. */
export interface Observed {
  /** The site counter (what is left of the cloud, or what is on the site). */
  site: number;
  depot: number;
  /** Parts sent this round. */
  moved: number;
  extra: number;
  /** What the site started with. */
  start: number;
}

/** One of the 2–3 things a science guess can be. */
export interface ScienceChoice {
  label: string;
  /** An item kind the world draws on the button. */
  icon?: string;
  /** What guessing this means, if it is not the truth (a key into the standard's `misconceptions`). */
  misconception?: string;
}

/**
 * A science task: guess which of the choices will happen, play it in the scene, then see which one
 * did. The standard owns the idea; the world draws the scene. A wrong guess is logged for the teacher
 * but never blocks play: seeing what happens is the learning.
 */
export interface ScienceTask {
  choices: ScienceChoice[];
  /** Index of the choice that is true. */
  truth: number;
  /** Which choice happened, from what the child did. -1 = nothing yet. */
  observe(o: Observed): number;
  /** The idea in kid words, shown with the result. */
  explain: string;
  /** Bacteria (parts) in the ship. */
  parts: number;
  /** Leaving things alone IS the experiment (the ship is empty): confirming with nothing sent is a valid play. */
  waits?: boolean;
}

export interface Task {
  id: string;
  blockId: string;
  problemType: string;
  story: string;
  speech?: string;
  act: Act;
  numbers: { a: number; b: number; c?: number };
  /** Above 20: acted out with ten-crates and singles. */
  big: boolean;
  /** For `join`: true when the supply holds exactly the change ("all of them"), false when the player counts it out. */
  exact?: boolean;
  answer: number;
  hint: string;
  /** Present when `act` is 'observe'. `answer` is then the index of the true choice. */
  science?: ScienceTask;
}

/** Words a standard may use, supplied by the world. */
export interface StoryVocab {
  hero: string;
  friend: string;
  helper: string;
  /** Short name of one ten-group ("crate"). */
  bundle: string;
  /** The world's sentences for a problem shape (story + hint). */
  write(shape: StoryShape, rng: () => number): { story: string; hint: string };
}

export interface StandardLayer {
  id: string;
  blocks: Block[];
  generate(block: Block, rng: () => number, vocab: StoryVocab): Task;
  /** Recomputes the answer from `act` and `numbers` alone; never reads `task.answer`. */
  verify(task: Task): number;
  /** Ordered most specific first; the first match names the misconception. */
  misconceptions: { id: string; label: string; detect(answer: number, task: Task): boolean; hint(task: Task, vocab: StoryVocab): string }[];
}

/**
 * One guess → act → check round, as the engine plays it. Stage 02 feeds neutral calibration
 * tasks; stage 03 converts the standard's `Task` into this shape.
 */
/** A quantity: a plain count of singles, or ten-crates plus singles. */
export type Qty = number | { bundles: number; units: number };

export interface PlayTask {
  id: string;
  /** What a correct play does, from the starting scene: parts to send to the bay / take out of it / pair up. Used by tests and demos. */
  plan?: { send?: Qty; take?: Qty; pair?: number };
  /** dissolve sites: how the starting wisps split into tinted groups (e.g. two clouds). */
  groups?: number[];
  /** Title of step 2 ("Deliver!"). */
  actTitle?: string;
  /** Which mechanic acts the story out. Default collect-build. */
  mechanic?: 'collect-build' | 'compare-rows' | 'crane-move';
  /** ≤ 2 short sentences, no equations. */
  story: string;
  speech?: string;
  siteId: string;
  depot: Qty;
  siteStart: Qty;
  /** compare-rows only: the longer row (fixed) and the shorter row (dragged under it). */
  compare?: { top: number; bottom: number; topLabel: string; bottomLabel: string };
  answer: number;
  /** Which counter shows the answer once the story is acted out correctly. */
  proof: Proof;
  /** Kid-words hint shown after `hintAfterMisses` wrong answers. */
  hint: string;
  /** Names the likely misconception behind a wrong final answer, with a kid-words hint. */
  diagnose?(answer: number): { id: string; hint: string } | null;
  /** For progress events. */
  blockId?: string;
  /** Dial range top. Above 2 × concreteMax the dial gets ±10 buttons. */
  max: number;
  /** Science tasks: the guess is one of these (by index) instead of a number. `answer` is the true index. */
  choices?: ScienceChoice[];
  /** Science tasks: which choice happened, from what the child did. -1 = nothing yet. */
  observe?(o: Observed): number;
  /** Science tasks: the idea in kid words, shown with the result. */
  explain?: string;
  /** Science tasks: what a wrong guess of choice `i` means. */
  diagnoseGuess?(i: number): { id: string; hint: string } | null;
  /** Science tasks: confirming with nothing sent is the experiment. */
  waits?: boolean;
}

export type Proof = 'site' | 'depot' | 'moved' | 'extra' | 'outcome';

export const qtyValue = (q: Qty): number => (typeof q === 'number' ? q : q.bundles * 10 + q.units);
export const qtyParts = (q: Qty): { bundles: number; units: number } => (typeof q === 'number' ? { bundles: 0, units: q } : q);

export type LayerModule<T> = { default: (kit: Kit) => T };

export interface GameManifest {
  slug: string;
  layers: { world: string | null; grade: string | null; standard: string | null };
  overrides?: { learner?: Partial<GradeLayer>; standard?: Record<string, unknown>; mechanic?: 'collect-build' | 'crane-move' };
  /** Teacher-facing title for the teacher view. */
  title?: string;
}

export type StackMode = 'sandbox' | 'shell' | 'game';

export interface Stack {
  slug: string;
  mode: StackMode;
  ids: GameManifest['layers'];
  world: WorldLayer;
  grade: GradeLayer;
  standard: StandardLayer | null;
  defaultMechanic?: 'collect-build' | 'crane-move';
}
