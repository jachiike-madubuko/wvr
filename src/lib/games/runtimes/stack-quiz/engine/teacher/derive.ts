// Teacher view: per student × block status, derived from progress events only (never stored separately).
// Rules: _factory/teacher-view.md.
import type { ProgressEvent } from '../progress/events';

export interface BlockInfo {
  id: string;
  title: string;
  unlockAfter: string | null;
}

export type CellStatus = 'locked' | 'open' | 'mastered' | 'done' | 'stuck';

export interface Cell {
  status: CellStatus;
  tasksDone: number;
  tasksNeeded: number;
  firstGuessRate: number | null;
  hintsUsed: number;
  topMisconception: string | null;
  stuckReason: 'misses' | 'idle' | null;
}

export interface StudentRow {
  student: string;
  cells: Record<string, Cell>;
  current: string | null;
}

export interface Group {
  blockId: string;
  misconception: string | null;
  students: string[];
}

export const STUCK_WINDOW = 4;
export const STUCK_MISSES = 3;
export const IDLE_MS = 90_000;

export function derive(events: ProgressEvent[], blocks: BlockInfo[], tasksPerBlock: number, now = Date.now()): { rows: StudentRow[]; groups: Group[] } {
  const byStudent = new Map<string, ProgressEvent[]>();
  for (const e of [...events].sort((a, b) => a.t - b.t)) {
    if (!byStudent.has(e.student)) byStudent.set(e.student, []);
    byStudent.get(e.student)!.push(e);
  }

  const rows: StudentRow[] = [];
  for (const [student, evs] of [...byStudent].sort(([a], [b]) => a.localeCompare(b))) {
    const done = new Set(evs.filter((e) => e.type === 'block-done').map((e) => e.blockId));
    const mastered = new Set(evs.filter((e) => e.type === 'block-master').map((e) => e.blockId));
    const last = evs[evs.length - 1];
    const current = [...evs].reverse().find((e) => e.type === 'task-start')?.blockId ?? null;
    const cells: Record<string, Cell> = {};
    for (const b of blocks) {
      const be = evs.filter((e) => 'blockId' in e && e.blockId === b.id);
      const answers = be.filter((e): e is Extract<ProgressEvent, { type: 'answer' }> => e.type === 'answer');
      const solved = answers.filter((a) => a.correct);
      const perTask = new Map<string, { missed: boolean; correct: boolean; firstGuessHit: boolean }>();
      for (const a of answers) {
        const cur = perTask.get(a.taskId) ?? { missed: false, correct: false, firstGuessHit: a.firstGuessHit };
        if (!a.correct) cur.missed = true;
        else cur.correct = true;
        perTask.set(a.taskId, cur);
      }
      const tasks = [...perTask.values()];
      const recent = tasks.slice(-STUCK_WINDOW);
      const misconCounts = new Map<string, number>();
      for (const a of answers) if (a.misconceptionId) misconCounts.set(a.misconceptionId, (misconCounts.get(a.misconceptionId) ?? 0) + 1);
      const top = [...misconCounts].sort((x, y) => y[1] - x[1])[0]?.[0] ?? null;
      const unlocked = !b.unlockAfter || done.has(b.unlockAfter);
      let stuckReason: Cell['stuckReason'] = null;
      if (!done.has(b.id) && current === b.id) {
        if (recent.length >= STUCK_MISSES && recent.filter((r) => r.missed).length >= STUCK_MISSES) stuckReason = 'misses';
        else if (last.type === 'task-start' && last.blockId === b.id && now - last.t > IDLE_MS) stuckReason = 'idle';
      }
      const status: CellStatus = stuckReason ? 'stuck' : mastered.has(b.id) ? 'mastered' : done.has(b.id) ? 'done' : unlocked ? 'open' : 'locked';
      cells[b.id] = {
        status,
        tasksDone: done.has(b.id) ? tasksPerBlock : Math.min(tasksPerBlock, new Set(solved.map((s) => s.taskId)).size),
        tasksNeeded: tasksPerBlock,
        firstGuessRate: tasks.length ? tasks.filter((x) => x.firstGuessHit).length / tasks.length : null,
        // hintsUsed on the solving answer is the task's total.
        hintsUsed: solved.reduce((n, a) => n + a.hintsUsed, 0),
        topMisconception: top,
        stuckReason,
      };
    }
    rows.push({ student, cells, current });
  }

  const groups = new Map<string, Group>();
  for (const r of rows) {
    for (const [blockId, c] of Object.entries(r.cells)) {
      if (c.status !== 'stuck') continue;
      const k = `${blockId}|${c.topMisconception ?? (c.stuckReason === 'idle' ? 'idle' : '')}`;
      if (!groups.has(k)) groups.set(k, { blockId, misconception: c.topMisconception ?? (c.stuckReason === 'idle' ? 'idle' : null), students: [] });
      groups.get(k)!.students.push(r.student);
    }
  }
  return { rows, groups: [...groups.values()].sort((a, b) => b.students.length - a.students.length) };
}
