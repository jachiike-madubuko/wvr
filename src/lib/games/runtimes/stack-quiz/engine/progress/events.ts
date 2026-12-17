// Progress events: the block emits these through host.onProgress; it never stores them.
// Shape is the teacher-view contract (_factory/teacher-view.md).
export type ProgressEvent =
  | { type: 'task-start'; student: string; blockId: string; taskId: string; t: number }
  | { type: 'guess'; student: string; blockId: string; taskId: string; guess: number; t: number }
  | { type: 'act-done'; student: string; blockId: string; taskId: string; result: number; t: number }
  | { type: 'answer'; student: string; blockId: string; taskId: string; answer: number; correct: boolean; firstTry: boolean; firstGuessHit: boolean; misconceptionId: string | null; hintsUsed: number; t: number }
  | { type: 'block-unlock'; student: string; blockId: string; t: number }
  | { type: 'block-master'; student: string; blockId: string; t: number }
  | { type: 'block-done'; student: string; blockId: string; t: number };
