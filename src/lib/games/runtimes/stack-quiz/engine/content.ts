// REPLACE per game (stage 03). Placeholder: addition within 10.
import type { Level, Problem } from './core/types';
import { learner } from './learner';

const rnd = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Build exactly 3 unique non-negative choices around `answer` from candidate distractors. */
export function choicesFor(answer: number, candidates: number[], max = 999): string[] {
  const pool = [...new Set(candidates)].filter((n) => n >= 0 && n <= max && n !== answer);
  const picks = shuffle(pool).slice(0, 2);
  for (let k = 1; picks.length < 2; k++) {
    for (const n of [answer + k, answer - k]) {
      if (picks.length < 2 && n >= 0 && n <= max && n !== answer && !picks.includes(n)) picks.push(n);
    }
  }
  return shuffle([answer, ...picks]).map(String);
}

function add10(prev?: Problem): Problem {
  for (;;) {
    const a = rnd(1, 9);
    const b = rnd(1, 10 - a);
    const prompt = `${a} + ${b} = ?`;
    if (prev?.prompt === prompt) continue;
    const ans = a + b;
    return {
      prompt,
      speech: `${a} plus ${b} equals what?`,
      answer: String(ans),
      choices: choicesFor(ans, [ans + 1, ans - 1, ans + 2, ans - 2]),
      hint: { kind: 'groups', a, b, op: '+' },
    };
  }
}

export const levels: Level[] = [
  { id: 'l1', name: 'Level 1', blurb: 'Add within 10', goalCount: learner.goalCount, problem: add10 },
  { id: 'l2', name: 'Level 2', blurb: 'Add within 10', goalCount: learner.goalCount, problem: add10 },
  { id: 'l3', name: 'Level 3', blurb: 'Add within 10', goalCount: learner.goalCount, problem: add10 },
];
