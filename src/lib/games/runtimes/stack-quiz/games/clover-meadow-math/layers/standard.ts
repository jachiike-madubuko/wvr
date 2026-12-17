// Standard layer: CCSS 2.OA.A.1 — one- and two-step add/subtract word problems within 100,
// all Table 1 situations, unknowns in all positions. Card: ../standard.md.
// Stories use only numerals and the world's words (vocab); no equations, ever.
import type { Block, Kit, StandardLayer, StoryVocab, Task } from '../../../engine/layers/types';

const blocks: Block[] = [
  { id: 'b1-bring', title: 'Bring More', skillTag: '2.OA.A.1 add to / put together, result unknown (≤20)', problemType: 'add-to', unlockAfter: null, tasksToMaster: 5 },
  { id: 'b2-take', title: 'Take Away', skillTag: '2.OA.A.1 take from, result unknown (≤20)', problemType: 'take-from', unlockAfter: 'b1-bring', tasksToMaster: 5 },
  { id: 'b3-missing', title: 'Missing Parts', skillTag: '2.OA.A.1 change unknown, start unknown (≤20)', problemType: 'unknown-change-start', unlockAfter: 'b2-take', tasksToMaster: 5 },
  { id: 'b4-compare', title: 'Who Has More?', skillTag: '2.OA.A.1 compare, difference unknown (≤12)', problemType: 'compare', unlockAfter: 'b3-missing', tasksToMaster: 5 },
  { id: 'b5-big', title: 'Big Loads', skillTag: '2.OA.A.1 add to / take from within 100 (tens and ones)', problemType: 'within-100', unlockAfter: 'b4-compare', tasksToMaster: 5 },
  { id: 'b6-two-step', title: 'Two Steps', skillTag: '2.OA.A.1 two-step add then take (≤20)', problemType: 'two-step', unlockAfter: 'b5-big', tasksToMaster: 5 },
];

/** Inclusive integer in [lo, hi]. */
const int = (rng: () => number, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
let seq = 0;
const id = (b: string) => `${b}-${++seq}`;

type Shape = Omit<Task, 'id' | 'story' | 'hint' | 'answer'>;

/** The standard decides the math: which situation, which numbers. The world words it (vocab.write). */
function shape(block: Block, rng: () => number): Shape {
  const blockId = block.id;
  switch (block.id) {
    case 'b1-bring': {
      const a = int(rng, 3, 14);
      const b = int(rng, 2, Math.min(9, 20 - a));
      const exact = rng() < 0.4;
      return { blockId, problemType: exact ? 'put-together' : 'add-to', act: 'join', exact, numbers: { a, b }, big: false };
    }
    case 'b2-take': {
      const a = int(rng, 6, 20);
      const b = int(rng, 2, Math.min(8, a - 1));
      return { blockId, problemType: 'take-from', act: 'separate', numbers: { a, b }, big: false };
    }
    case 'b3-missing': {
      if (rng() < 0.5) {
        const a = int(rng, 4, 15);
        const t = int(rng, a + 2, Math.min(20, a + 9));
        return { blockId, problemType: 'add-to-change-unknown', act: 'fill', numbers: { a, b: t }, big: false };
      }
      const r = int(rng, 3, 12);
      const took = int(rng, 2, Math.min(8, 20 - r));
      return { blockId, problemType: 'take-from-start-unknown', act: 'join', exact: true, numbers: { a: r, b: took }, big: false };
    }
    case 'b4-compare': {
      const a = int(rng, 5, 12);
      const b = int(rng, 2, a - 1);
      return { blockId, problemType: rng() < 0.4 ? 'compare-fewer' : 'compare-more', act: 'compare', numbers: { a, b }, big: false };
    }
    case 'b5-big': {
      // Tens and ones, no regrouping: crates and singles never need repacking.
      if (rng() < 0.5) {
        const at = int(rng, 1, 5), ao = int(rng, 0, 6);
        const bt = int(rng, 1, Math.min(3, 9 - at)), bo = int(rng, 1, Math.min(6, 9 - ao));
        return { blockId, problemType: 'add-to-within-100', act: 'join', exact: true, numbers: { a: at * 10 + ao, b: bt * 10 + bo }, big: true };
      }
      const at = int(rng, 3, 9), ao = int(rng, 2, 9);
      const bt = int(rng, 1, Math.min(4, at - 1)), bo = int(rng, 1, Math.min(8, ao));
      return { blockId, problemType: 'take-from-within-100', act: 'separate', numbers: { a: at * 10 + ao, b: bt * 10 + bo }, big: true };
    }
    case 'b6-two-step':
    default: {
      const a = int(rng, 4, 12);
      const b = int(rng, 2, Math.min(8, 20 - a));
      // Bringing and using the same amount would leave the answer at the start (a free pass), so c ≠ b.
      let c = int(rng, 2, Math.min(8, a + b - 1));
      if (c === b) c = c < Math.min(8, a + b - 1) ? c + 1 : c - 1;
      return { blockId, problemType: 'two-step-add-take', act: 'join-separate', numbers: { a, b, c }, big: false };
    }
  }
}

function make(block: Block, rng: () => number, v: StoryVocab): Task {
  const sh = shape(block, rng);
  const { story, hint } = v.write(sh, rng);
  const t: Task = { ...sh, id: id(block.id), story, hint, answer: 0 };
  t.answer = verify(t);
  return t;
}

function verify(t: Task): number {
  const { a, b, c = 0 } = t.numbers;
  switch (t.act) {
    case 'join': return a + b;
    case 'separate': return a - b;
    case 'fill': return b - a;
    case 'compare': return a - b;
    case 'join-separate': return a + b - c;
    default: throw new Error(`act "${t.act}" is not arithmetic`);
  }
}

/** The numbers that appear in the story. */
const storyNumbers = (t: Task) => [t.numbers.a, t.numbers.b, t.numbers.c].filter((n): n is number => n !== undefined);

/** What the answer would be if the player did the opposite operation. */
function oppositeOp(t: Task): number {
  const { a, b, c = 0 } = t.numbers;
  switch (t.act) {
    case 'join': return Math.abs(a - b);
    case 'separate': return a + b;
    case 'fill': return a + b;
    case 'compare': return a + b;
    case 'join-separate': return a - b + c;
    default: throw new Error(`act "${t.act}" is not arithmetic`);
  }
}

const misconceptions: StandardLayer['misconceptions'] = [
  {
    id: 'nothing-yet',
    label: 'pressed Confirm before doing the story',
    detect: (ans, t) => ans === 0 && t.answer !== 0,
    hint: () => 'Nothing has moved yet. Do the story, then Confirm.',
  },
  {
    id: 'one-step-only',
    label: 'did only one of two steps',
    detect: (ans, t) => t.act === 'join-separate' && (ans === t.numbers.a + t.numbers.b || ans === t.numbers.a - (t.numbers.c ?? 0)),
    hint: (t) => `There are two steps. Bring ${t.numbers.b}, and take out ${t.numbers.c}.`,
  },
  {
    id: 'wrong-operation',
    label: 'added instead of took away (or the reverse)',
    detect: (ans, t) => ans === oppositeOp(t) && ans !== t.answer,
    hint: (_t, v) => `Is ${v.helper} adding more or taking some away? Read it again.`,
  },
  {
    id: 'story-number',
    label: 'answered with a number from the story',
    detect: (ans, t) => storyNumbers(t).includes(ans) && ans !== t.answer,
    hint: () => 'That number is in the story. Act it out to find a new number.',
  },
  {
    id: 'tens-ones',
    label: 'mixed up tens and ones',
    detect: (ans, t) => t.big && ans !== t.answer && (Math.abs(ans - t.answer) % 10 === 0 || reverseDigits(ans) === t.answer),
    hint: (_t, v) => `Count each ${v.bundle} as 10 and each single as 1.`,
  },
  {
    id: 'off-by-one',
    label: 'counting slip (off by one)',
    detect: (ans, t) => Math.abs(ans - t.answer) === 1,
    hint: () => 'So close! Count again, one at a time.',
  },
];

function reverseDigits(n: number): number {
  return n >= 10 ? Number(String(n).split('').reverse().join('')) : n;
}

export default function ccss2OAA1(_kit: Kit): StandardLayer {
  return {
    id: 'ccss-2.OA.A.1',
    blocks,
    generate: (block, rng, vocab) => make(block, rng, vocab),
    verify,
    misconceptions,
  };
}
