// Neutral calibration tasks: the grade-fit check for stage 02. They exercise the whole
// guess → act → check loop with estimating and counting only, never the standard's math.
import type { PlayTask, SiteSpec, WorldLayer } from './types';

function fill(s: SiteSpec, i: number): PlayTask {
  return {
    id: `cal-fill-${s.id}-${i}`,
    story: `How many parts fit on the ${s.name}? Guess, then fill it!`,
    siteId: s.id,
    depot: Math.min(12, s.slots + 2),
    siteStart: 0,
    answer: s.slots,
    proof: 'site',
    hint: `Count every spot on the ${s.name}.`,
    max: 20,
  };
}

function moveAll(s: SiteSpec, i: number, rng: () => number): PlayTask {
  const n = Math.min(s.slots, 12, 5 + Math.floor(rng() * 5));
  return {
    id: `cal-move-${s.id}-${i}`,
    story: 'How many parts are in the supply? Guess, then move them all!',
    siteId: s.id,
    depot: n,
    siteStart: 0,
    answer: n,
    proof: 'site',
    hint: 'Count each part as it moves.',
    max: 20,
  };
}

/** `count` tasks, alternating fill / move-all across the world's sites. */
export function calibrationTasks(world: WorldLayer, count: number, rng: () => number = Math.random): PlayTask[] {
  const out: PlayTask[] = [];
  // Calibration fits the 12-part depot: only single-kind sites with at most 10 slots.
  const small = world.sites.filter((s) => (s.role ?? 'build') === 'build' && s.mode !== 'dissolve' && !s.bundleSlots && s.slots <= 10);
  for (let i = 0; i < count; i++) {
    const s = small[i % small.length];
    out.push(i % 2 === 0 ? fill(s, i) : moveAll(s, i, rng));
  }
  return out;
}
