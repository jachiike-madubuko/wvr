import type { Container } from 'pixi.js';

/** A number-line task: place the marker on `target`. Ticks are `divisions` equal parts of min..max. */
export interface LineTask {
  min: number;
  max: number;
  divisions: number;
  target: number;
}

export interface Problem {
  /** Shown big in the prompt panel, e.g. "8 + 7 = ?" */
  prompt: string;
  /** Read aloud by speech synthesis */
  speech: string;
  answer: string;
  /** Exactly 3 unique choices, includes answer */
  choices: string[];
  hint?: Hint;
  /** Present for number-line problems; then `choices` is empty and `answer` is the target as text. */
  line?: LineTask;
}

export type Hint =
  | { kind: 'groups'; a: number; b: number; op: '+' | '-' }
  | { kind: 'text'; text: string }
  /** Fraction/bar model: each row is `den` equal blocks; `parts` fill from the left (tone 0 or 1). */
  | { kind: 'bars'; rows: { den: number; parts: { n: number; tone: 0 | 1 }[] }[] };

export interface Level {
  id: string;
  name: string;
  blurb: string;
  /** Correct answers needed to finish the mission */
  goalCount: number;
  problem(prev?: Problem): Problem;
}

export interface Backdrop extends Container {
  /** Called every frame with elapsed ms */
  tick?(dtMs: number): void;
}

export interface Hero extends Container {
  /** Optional flame/exhaust node the Play scene flickers */
  flame?: Container;
}

export interface Theme {
  id: string;
  title: string;
  tagline: string;
  meterLabel: string;
  winLine: string;
  fontFamily: string;
  /** Tilt the hero toward the destination on launch (default true; false for characters) */
  heroTilt?: boolean;
  colors: {
    bg: number;
    panel: number;
    panelBorder: number;
    text: number;
    accent: number;
    accent2: number;
    good: number;
    button: number;
  };
  backdrop(w: number, h: number): Backdrop;
  hero(): Hero;
  /** Level goal picture (planet etc.), centered at 0,0 with radius r */
  destination(levelIndex: number, r: number): Container;
  /** Answer orb body (no text), centered at 0,0 with radius r */
  pickup(r: number, seed: number): Container;
}

/** Delivery parameters owned by the learner lens (see lenses/learners/*.md). */
export interface LearnerConfig {
  /** Answer block radius in design px (hit area adds 14) */
  orbRadius: number;
  /** Show the hint once a problem has this many misses */
  hintAfterMisses: number;
  /** Highlight the correct answer once a problem has this many misses. Max useful value is choices−1 (2); null = never. */
  glowAfterMisses: number | null;
  /** Read each new problem aloud automatically */
  autoSpeak: boolean;
  /** Correct answers needed per mission */
  goalCount: number;
}
