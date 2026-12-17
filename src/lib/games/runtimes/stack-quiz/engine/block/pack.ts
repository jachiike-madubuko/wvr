import type { LearnerConfig, Level, Theme } from '../core/types';
import type { Stack } from '../layers/types';

/**
 * Everything that makes one game different from another, injected into the engine at mount time:
 * the world (theme), the standard (levels + generators) and the learner fit (config).
 */
export type Mechanic = 'bubble-quiz' | 'number-line' | 'stack';
export const MECHANICS: readonly Mechanic[] = ['bubble-quiz', 'number-line', 'stack'];

export interface GamePack {
  theme: Theme;
  levels: Level[];
  learner: LearnerConfig;
  /** Which interaction plays this pack. Default: bubble-quiz. */
  mechanic?: Mechanic;
  /** Layered game (world + grade + standard from library/). Required when mechanic is 'stack'. */
  stack?: Stack;
}

export class InvalidPackError extends Error {
  constructor(readonly problems: string[]) {
    super(`invalid game pack: ${problems.join('; ')}`);
    this.name = 'InvalidPackError';
  }
}

// Live bindings. Engine modules import these; mountBlock sets them for the life of one block.
export let theme: Theme = undefined as unknown as Theme;
export let levels: Level[] = [];
export let learner: LearnerConfig = undefined as unknown as LearnerConfig;
export let mechanic: Mechanic = 'bubble-quiz';
export let stack: Stack = undefined as unknown as Stack;

export function setPack(pack: GamePack): void {
  theme = pack.theme;
  levels = pack.levels;
  learner = pack.learner;
  mechanic = pack.mechanic ?? 'bubble-quiz';
  stack = pack.stack as Stack;
}

export function clearPack(): void {
  theme = undefined as unknown as Theme;
  levels = [];
  learner = undefined as unknown as LearnerConfig;
  mechanic = 'bubble-quiz';
  stack = undefined as unknown as Stack;
}

const FNS = ['backdrop', 'hero', 'destination', 'pickup'] as const;

/** Pure structural check. Returns problems; an empty list means the pack can be mounted. */
export function validatePack(pack: GamePack | undefined | null): string[] {
  if (!pack || typeof pack !== 'object') return ['pack: missing'];
  const problems: string[] = [];
  if (pack.mechanic !== undefined && !MECHANICS.includes(pack.mechanic)) {
    problems.push(`pack: unknown mechanic "${String(pack.mechanic)}"`);
  }
  if (pack.mechanic === 'stack') {
    const st = pack.stack;
    if (!st) problems.push('stack: missing');
    else {
      if (!st.world) problems.push('stack: world layer missing');
      else for (const k of ['unit', 'bundle']) if (!st.world.itemKinds?.includes(k)) problems.push(`stack: world must draw item kind "${k}"`);
      if (!st.world?.sites?.length) problems.push('stack: world needs at least one site');
      if (!st.grade) problems.push('stack: grade layer missing');
    }
  }

  const t = pack.theme as Partial<Theme> | undefined;
  if (!t) problems.push('theme: missing');
  else {
    if (!t.id) problems.push('theme: id is required');
    if (!t.title) problems.push('theme: title is required');
    if (!t.fontFamily) problems.push('theme: fontFamily is required');
    if (!t.colors) problems.push('theme: colors are required');
    for (const fn of FNS) if (typeof t[fn] !== 'function') problems.push(`theme: ${fn}() is required`);
  }

  const lv = pack.levels;
  if (!Array.isArray(lv) || lv.length === 0) problems.push('levels: at least one level is required');
  else {
    const seen = new Set<string>();
    for (const l of lv) {
      if (!l.id) problems.push('levels: every level needs an id');
      else if (seen.has(l.id)) problems.push(`levels: duplicate id "${l.id}"`);
      else seen.add(l.id);
      if (!(l.goalCount > 0)) problems.push(`levels: "${l.id}" needs goalCount > 0`);
      if (typeof l.problem !== 'function') problems.push(`levels: "${l.id}" needs problem()`);
    }
  }

  const ln = pack.learner as Partial<LearnerConfig> | undefined;
  if (!ln) problems.push('learner: missing');
  else {
    if (!(ln.orbRadius! > 0)) problems.push('learner: orbRadius must be > 0');
    if (!(ln.hintAfterMisses! >= 1)) problems.push('learner: hintAfterMisses must be >= 1');
    if (!(ln.goalCount! > 0)) problems.push('learner: goalCount must be > 0');
  }
  return problems;
}
