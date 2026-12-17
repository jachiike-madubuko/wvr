// Bridge: a standard's abstract Task → the engine's PlayTask, staged with the world's things.
// The standard decides the numbers; the world words the story and picks the scene (fill, dissolve,
// or compare rows). This file only decides where the numbers sit in that scene.
import type { PlayTask, Qty, SiteSpec, Stack, StandardLayer, StoryShape, StoryVocab, Task, WorldLayer } from './types';

const tensOnes = (n: number): Qty => ({ bundles: Math.floor(n / 10), units: n % 10 });
const DEPOT_SINGLES = 12;

export function vocabFor(world: WorldLayer): StoryVocab {
  const n = world.nouns;
  return {
    hero: n.hero,
    friend: n.friend,
    helper: n.helper,
    bundle: n.items.bundle?.one ?? 'ten',
    write: (shape, rng) => world.story.write(shape, rng),
  };
}

export const shapeOf = (t: Task): StoryShape => ({ blockId: t.blockId, problemType: t.problemType, act: t.act, numbers: t.numbers, big: t.big, exact: t.exact });

/** Spare parts in the ship beyond what the story needs, so the player must count rather than empty the hold. */
const extras = (need: number) => Math.max(0, Math.min(3, DEPOT_SINGLES - need));

export function toPlayTask(task: Task, stack: Stack): PlayTask {
  const site = stack.world.siteFor(shapeOf(task));
  const { a, b } = task.numbers;
  const q = (n: number): Qty => (task.big ? tensOnes(n) : n);
  const std = stack.standard!;
  const vocab = vocabFor(stack.world);
  const base = {
    id: task.id,
    blockId: task.blockId,
    story: task.story,
    speech: task.speech,
    siteId: site.id,
    answer: task.answer,
    hint: task.hint,
    // Room above the answer range so typical wrong answers (e.g. adding instead of taking away) can
    // be entered, and so diagnosed. ±10 buttons appear only for the within-100 range.
    max: task.big ? 150 : 40,
    actTitle: { join: 'Deliver!', fill: 'Deliver!', 'join-separate': 'Deliver!', separate: 'Take them out!', compare: 'Line them up!', observe: 'Send them!' }[task.act],
    diagnose(ans: number) {
      const m = std.misconceptions.find((x) => x.detect(ans, task));
      return m ? { id: m.id, hint: m.hint(task, vocab) } : null;
    },
  };

  if (task.act === 'observe') return stageObserve(task, site, base, std, vocab);

  if (task.act === 'compare') {
    return {
      ...base,
      mechanic: 'compare-rows',
      siteStart: 0,
      depot: 0,
      compare: { top: a, bottom: b, topLabel: stack.world.nouns.hero, bottomLabel: stack.world.nouns.friend },
      proof: 'extra',
      plan: { pair: b },
    };
  }

  if (site.mode === 'dissolve') return stageDissolve(task, site, base, q);
  const res = stageFill(task, base, q);
  return stack.defaultMechanic === 'crane-move' ? { ...res, mechanic: 'crane-move' } : res;
}

type Base = Omit<PlayTask, 'siteStart' | 'depot' | 'proof'>;

/**
 * Science tasks: a cloud of leaves (a = how many), bacteria in the ship (parts), and a prediction
 * about what happens. The standard owns the idea (`task.science`); this only stages it.
 */
function stageObserve(task: Task, site: SiteSpec, base: Base, std: StandardLayer, vocab: StoryVocab): PlayTask {
  const sci = task.science;
  if (!sci) throw new Error(`observe task ${task.id} has no science payload`);
  if (site.mode !== 'dissolve') throw new Error(`observe tasks need a dissolve site, not "${site.id}"`);
  return {
    ...base,
    actTitle: sci.waits ? 'Watch closely!' : 'Send the helpers!',
    siteStart: task.numbers.a,
    depot: sci.parts,
    proof: 'outcome',
    plan: sci.waits ? {} : { send: sci.parts },
    max: 0,
    answer: sci.truth,
    choices: sci.choices,
    observe: sci.observe,
    explain: sci.explain,
    waits: sci.waits,
    diagnoseGuess(i: number) {
      const key = sci.choices[i]?.misconception;
      const m = key ? std.misconceptions.find((x) => x.id === key) : undefined;
      return m ? { id: m.id, hint: m.hint(task, vocab) } : null;
    },
  };
}

/** Fill sites: parts are delivered to build the site up (or taken out of it). */
function stageFill(task: Task, base: Base, q: (n: number) => Qty): PlayTask {
  const { a, b, c = 0 } = task.numbers;
  switch (task.act) {
    case 'join':
      return task.big
        ? { ...base, siteStart: tensOnes(a), depot: tensOnes(b), proof: 'site', plan: { send: q(b) } }
        : { ...base, siteStart: a, depot: task.exact ? b : b + extras(b), proof: 'site', plan: { send: b } };
    case 'separate':
      return { ...base, siteStart: task.big ? tensOnes(a) : a, depot: task.big ? { bundles: 0, units: 0 } : 0, proof: 'site', plan: { take: q(b) } };
    case 'fill':
      return { ...base, siteStart: a, depot: b - a + extras(b - a), proof: 'moved', plan: { send: b - a } };
    case 'join-separate':
      return { ...base, siteStart: a, depot: b + extras(b), proof: 'site', plan: { send: b, take: c } };
    default:
      throw new Error(`fill site cannot host act "${task.act}"`);
  }
}

/**
 * Dissolve sites: the site starts as a cloud of wisps, and every part delivered clears one (a crate
 * clears a clump of ten). The site counter shows what is left; the arrow counter shows parts sent.
 */
function stageDissolve(task: Task, site: SiteSpec, base: Base, q: (n: number) => Qty): PlayTask {
  const { a, b, c = 0 } = task.numbers;
  switch (task.act) {
    case 'join': {
      // Two groups of wisps; clearing them all takes a + b parts, and that count is the answer.
      if (task.big || a + b > DEPOT_SINGLES) throw new Error(`dissolve site cannot host join ${a}+${b}: the ship holds ${DEPOT_SINGLES}`);
      return { ...base, siteStart: a + b, groups: [a, b], depot: a + b + extras(a + b), proof: 'moved', plan: { send: a + b } };
    }
    case 'separate':
      return {
        ...base,
        siteStart: task.big ? tensOnes(a) : a,
        depot: task.big ? tensOnes(b) : b + extras(b),
        proof: 'site',
        plan: { send: q(b) },
      };
    case 'join-separate':
      // Two groups of wisps (a, then b drifting in); clear c of them; count what is left.
      return { ...base, siteStart: a + b, groups: [a, b], depot: c + extras(c), proof: 'site', plan: { send: c } };
    default:
      throw new Error(`dissolve site cannot host act "${task.act}"`);
  }
}
