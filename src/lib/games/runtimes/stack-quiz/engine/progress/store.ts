// Which blocks a student has finished and mastered, persisted through the host's storage.
import { storage } from '../core/storage';
import type { Block } from '../layers/types';

export interface Progress {
  done: string[];
  mastered: string[];
}

const key = (slug: string, student: string) => `icm:progress:${slug}:${student}`;

export function loadProgress(slug: string, student: string): Progress {
  try {
    const raw = storage.getItem(key(slug, student));
    const p = raw ? (JSON.parse(raw) as Progress) : null;
    return { done: p?.done ?? [], mastered: p?.mastered ?? [] };
  } catch {
    return { done: [], mastered: [] };
  }
}

export function saveProgress(slug: string, student: string, p: Progress): void {
  storage.setItem(key(slug, student), JSON.stringify(p));
}

export function isUnlocked(b: Block, p: Progress): boolean {
  return !b.unlockAfter || p.done.includes(b.unlockAfter);
}

export type BlockStatus = 'locked' | 'open' | 'done' | 'mastered';

export function statusOf(b: Block, p: Progress): BlockStatus {
  if (p.mastered.includes(b.id)) return 'mastered';
  if (p.done.includes(b.id)) return 'done';
  return isUnlocked(b, p) ? 'open' : 'locked';
}
