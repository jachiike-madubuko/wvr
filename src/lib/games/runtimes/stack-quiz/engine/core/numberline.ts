/** Pure number-line math. Ticks are evenly spaced; `divisions` equal parts between min and max. */
export interface LineSpec {
  min: number;
  max: number;
  divisions: number;
}

export const tickCount = (s: LineSpec): number => s.divisions + 1;

const stepSize = (s: LineSpec): number => (s.max - s.min) / s.divisions;

export const valueAt = (s: LineSpec, index: number): number => s.min + index * stepSize(s);

export function tickIndex(s: LineSpec, value: number): number {
  const i = Math.round((value - s.min) / stepSize(s));
  return Math.max(0, Math.min(s.divisions, i));
}

/** Nearest tick value, clamped to the ends. */
export const snap = (s: LineSpec, value: number): number => valueAt(s, tickIndex(s, value));

/** Move one tick left (-1) or right (+1). Stops at the ends. */
export function stepTick(s: LineSpec, value: number, dir: -1 | 1): number {
  return valueAt(s, Math.max(0, Math.min(s.divisions, tickIndex(s, value) + dir)));
}

export const xFor = (s: LineSpec, value: number, x0: number, x1: number): number =>
  x0 + ((value - s.min) / (s.max - s.min)) * (x1 - x0);

/** Screen x to the nearest tick value. */
export function valueFromX(s: LineSpec, x: number, x0: number, x1: number): number {
  const t = (x - x0) / (x1 - x0);
  return snap(s, s.min + t * (s.max - s.min));
}
