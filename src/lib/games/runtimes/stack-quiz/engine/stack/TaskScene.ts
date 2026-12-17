// Guess → act → check rounds. With a standard layer: one block of the standard's tasks, acted out in
// collect-build or compare-rows. Without one (stage 02): neutral calibration tasks.
import { Container, Graphics, Ticker } from 'pixi.js';
import { stack, theme } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { host } from '../core/host';
import { go, Scene } from '../core/scene';
import { wait } from '../core/tween';
import { iconButton, label } from '../core/ui';
import { calibrationTasks } from '../layers/calibration';
import { toPlayTask, vocabFor } from '../layers/play';
import type { Block, HeroView, PlayTask, Task, Ticking } from '../layers/types';
import { CollectBuild } from '../mechanics/collectBuild';
import { CompareRows } from '../mechanics/compareRows';
import { CraneMove } from '../mechanics/craneMove';
import { GuessVerify, type RoundResult } from '../mechanics/guessVerify';
import type { ProgressEvent } from '../progress/events';
import { isUnlocked, loadProgress, saveProgress } from '../progress/store';
import { BlockMapScene } from './BlockMapScene';
import { exposeDebug } from './debug';
import { StackDoneScene } from './StackDoneScene';
import { StackTitleScene } from './StackTitleScene';
import { PromptBar, say, SpeechBubble } from './ui';

/** An event before the scene stamps who and when. */
type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type Emit = DistOmit<ProgressEvent, 'student' | 't'>;

export const student = () => host.student || 'student';

/** One block's tasks: no two identical stories in a row. */
function blockTasks(block: Block): Task[] {
  const std = stack.standard!;
  const vocab = vocabFor(stack.world);
  const out: Task[] = [];
  for (let guard = 0; out.length < stack.grade.tasksPerBlock && guard < 200; guard++) {
    const t = std.generate(block, Math.random, vocab);
    if (out.some((o) => o.story === t.story)) continue;
    out.push(t);
  }
  if (block.id === 'b3-missing') {
    const fillIdx = out.findIndex((t) => t.act === 'fill');
    if (fillIdx > 0) {
      const [firstFill] = out.splice(fillIdx, 1);
      out.unshift(firstFill);
    }
  }
  return out;
}

export class TaskScene extends Scene {
  private backdrop!: Container & Ticking;
  private cb!: CollectBuild;
  private cr!: CompareRows;
  private cm!: CraneMove;
  private gv!: GuessVerify;
  private prompt!: PromptBar;
  private bubble!: SpeechBubble;
  private siteName!: ReturnType<typeof label>;
  private dots = new Graphics();
  private tasks: PlayTask[] = [];
  private index = 0;
  private log: RoundResult[] = [];

  constructor(private readonly block: Block | null = null) {
    super();
  }

  onEnter(): void {
    const w = stack.world;
    const g = stack.grade;
    this.tasks = this.block && stack.standard ? blockTasks(this.block).map((t) => toPlayTask(t, stack)) : calibrationTasks(w, g.tasksPerBlock);
    this.backdrop = w.drawBackdrop(DESIGN_W, DESIGN_H);
    this.cb = new CollectBuild(w, g, {
      onPoke: () => {
        this.bubble.show(w.copy.poke ?? 'Hands go right through. Try light instead!');
        void this.hero()?.think();
      },
    });
    this.cr = new CompareRows(w, g);
    this.cm = new CraneMove(w, g);
    this.gv = new GuessVerify(g, this.cb, {
      onPhase: (p) => {
        // A hint stays up while the player fixes the delivery; it goes when the next Confirm starts.
        if (p !== 'act') {
          this.bubble.hide();
          this.cm.clearKeys();
        }
      },
      onHint: (text) => {
        this.bubble.show(text);
        void this.hero()?.think();
        say(text);
      },
      onCorrect: (r) => this.correct(r),
      onGuess: (guess) => this.report({ type: 'guess', blockId: this.blockId(), taskId: this.task().id, guess }),
      onBuilt: (result) => this.report({ type: 'act-done', blockId: this.blockId(), taskId: this.task().id, result }),
      onAnswer: (answer, correct, misconceptionId, r) => {
        this.report({
          type: 'answer',
          blockId: this.blockId(),
          taskId: this.task().id,
          answer,
          correct,
          firstTry: r.answers.length === 1,
          firstGuessHit: r.guess === this.task().answer,
          misconceptionId,
          hintsUsed: r.hintsUsed,
        });
      },
    });
    this.gv.position.set(DESIGN_W / 2, 245);
    this.prompt = new PromptBar(860, g.textPx);
    this.prompt.position.set(DESIGN_W / 2, 12);
    this.bubble = new SpeechBubble();
    this.bubble.position.set(DESIGN_W / 2 + 150, 360);
    this.siteName = label('', 30, theme.colors.text, { stroke: { color: 0x000000, width: 5 } });
    this.siteName.anchor.set(0, 0.5);
    this.siteName.position.set(1045, w.groundY + 62);
    this.dots.position.set(1170, 62);
    const home = iconButton('⌂', () => go(new StackTitleScene()), 38);
    home.position.set(60, 62);
    home.accessibleTitle = 'Home';
    this.addChild(this.backdrop, this.cb, this.cr, this.cm, this.siteName, this.gv, this.prompt, this.bubble, this.dots, home);
    if (stack.standard) {
      const mapBtn = iconButton('⊞', () => go(new BlockMapScene()), 38);
      mapBtn.position.set(148, 62);
      mapBtn.accessibleTitle = 'Missions';
      this.addChild(mapBtn);
    }
    this.load();

    exposeDebug('task', this, {
      state: () => ({
        phase: this.gv.phase,
        dial: this.gv.dial.value,
        choice: this.gv.choice,
        index: this.index,
        total: this.tasks.length,
        task: { ...this.task(), diagnose: undefined, observe: undefined, diagnoseGuess: undefined },
        mechanic: this.task().mechanic ?? 'collect-build',
        depot: this.cm.visible ? this.cm.depotCount : this.cb.depotCount,
        site: this.cm.visible ? this.cm.siteCount : this.cb.siteCount,
        moved: this.cm.visible ? this.cm.movedCount : this.cb.movedCount,
        extra: this.cr.count('extra'),
        paired: this.cr.paired,
        crane: this.cm.visible ? { ...this.cm.cranePos, carrying: this.cm.isCarrying } : undefined,
        bubble: this.bubble.message,
        chip: this.gv.message,
        blockId: this.blockId(),
      }),
      press: (n: Parameters<GuessVerify['press']>[0]) => this.gv.press(n),
      setDial: (v: number) => this.gv.dial.set(v),
      choose: (i: number) => this.gv.choose(i),
      sendOne: (kind?: 'unit' | 'bundle') => (this.cm.visible ? this.cm.sendOne(kind) : this.cb.sendOne(kind)),
      takeOne: (kind?: 'unit' | 'bundle') => (this.cm.visible ? this.cm.takeOne(kind) : this.cb.takeOne(kind)),
      wispPoints: () => this.cb.wispPoints(),
      pairOne: () => this.cr.pairOne(),
      unpairOne: () => this.cr.unpairOne(),
      pilePoints: () => this.cr.pilePoints(),
      slotPoint: (i: number) => this.cr.slotPoint(i),
      controls: () => this.gv.controls(),
      log: () => this.log,
      home: () => go(new StackTitleScene()),
    });
  }

  private task(): PlayTask {
    return this.tasks[this.index];
  }

  private blockId(): string {
    return this.block?.id ?? 'calibration';
  }

  private hero(): HeroView | null {
    if (this.task().mechanic === 'crane-move') return null;
    return this.task().mechanic === 'compare-rows' ? this.cr.hero : this.cb.hero;
  }

  private report(e: Emit): void {
    try {
      host.onProgress?.({ ...e, student: student(), t: Date.now() } as ProgressEvent);
    } catch (err) {
      console.warn('onProgress failed', err);
    }
  }

  private load(): void {
    const t = this.task();
    const compare = t.mechanic === 'compare-rows';
    const crane = t.mechanic === 'crane-move';
    this.cb.visible = !compare && !crane;
    this.cr.visible = compare;
    this.cm.visible = crane;
    this.siteName.visible = !compare;
    if (compare) {
      this.cr.setup(t.compare!, stack.world.sites.find((s) => s.id === t.siteId)?.itemKind ?? 'unit');
      this.gv.setAct(this.cr);
    } else if (crane) {
      const spec = stack.world.sites.find((s) => s.id === t.siteId) ?? stack.world.sites[0];
      this.siteName.text = spec.name;
      const big = typeof t.siteStart !== 'number' || typeof t.depot !== 'number';
      this.cm.setup(spec, t.depot, t.siteStart, { showMoved: t.proof === 'moved', mixed: big });
      this.gv.setAct(this.cm);
    } else {
      const spec = stack.world.sites.find((s) => s.id === t.siteId) ?? stack.world.sites[0];
      this.siteName.text = spec.name;
      const big = typeof t.siteStart !== 'number' || typeof t.depot !== 'number';
      this.cb.setup(spec, t.depot, t.siteStart, { showMoved: t.proof === 'moved', mixed: big, groups: t.groups });
      this.gv.setAct(this.cb);
    }
    this.prompt.set(t.story, t.speech ?? t.story);
    // The guess bar's tab sits just under the story, however many lines it has.
    this.gv.y = Math.max(245, this.prompt.bottom + 40 + (stack.grade.targetPx + 40) / 2 + 8);
    this.bubble.y = Math.max(360, this.gv.y + 140);
    // Science notes are long: park the bubble over the ship so the garden stays in view.
    this.bubble.x = t.choices ? 360 : DESIGN_W / 2 + 150;
    if (stack.grade.readAloud === 'auto') say(t.speech ?? t.story);
    this.bubble.hide();
    this.drawDots();
    this.gv.start(t);
    this.report({ type: 'task-start', blockId: this.blockId(), taskId: t.id });
  }

  private drawDots(): void {
    this.dots.clear();
    const n = this.tasks.length;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 26;
      this.dots.circle(x, 0, 9).fill(i < this.index ? theme.colors.good : i === this.index ? theme.colors.accent2 : 0x3a3f58);
    }
  }

  private async correct(r: RoundResult): Promise<void> {
    this.log.push(r);
    // Science tasks end on the idea (what happened and why), held long enough to read.
    this.bubble.show(r.note || stack.world.copy.celebrate[this.index % stack.world.copy.celebrate.length]);
    if (r.note) say(r.note);
    await (this.hero()?.celebrate() ?? wait(this, 350));
    // Time to read the idea: about a third of a second a word, between 3 and 8 seconds.
    await wait(this, r.note ? Math.min(8000, Math.max(3000, 1200 + r.note.split(/\s+/).length * 330)) : 600);
    if (this.destroyed) return;
    this.index++;
    if (this.index < this.tasks.length) return this.load();
    go(new StackDoneScene(this.log, this.block, this.finishBlock()));
  }

  /** Save the block as done (and mastered if earned), announce newly unlocked blocks. Returns mastered. */
  private finishBlock(): boolean {
    const b = this.block;
    if (!b || !stack.standard) return false;
    const firstTry = this.log.filter((r) => r.answers.length === 1).length;
    const mastered = firstTry >= b.tasksToMaster;
    const p = loadProgress(stack.slug, student());
    const before = new Set(stack.standard.blocks.filter((x) => isUnlocked(x, p)).map((x) => x.id));
    if (!p.done.includes(b.id)) p.done.push(b.id);
    if (mastered && !p.mastered.includes(b.id)) p.mastered.push(b.id);
    saveProgress(stack.slug, student(), p);
    this.report({ type: 'block-done', blockId: b.id });
    if (mastered) this.report({ type: 'block-master', blockId: b.id });
    for (const x of stack.standard.blocks) if (isUnlocked(x, p) && !before.has(x.id)) this.report({ type: 'block-unlock', blockId: x.id });
    return mastered;
  }

  onKey(key: string): boolean {
    if (this.gv.key(key)) return true;
    if (this.gv.phase !== 'act') return false;
    const mech = this.task().mechanic;
    if (mech === 'crane-move') return this.cm.onKeyDown(key);
    const compare = mech === 'compare-rows';
    if (key === ' ') {
      if (compare) this.cr.pairOne();
      else void this.cb.sendOne();
      return true;
    }
    if (key === 'c' && !compare) {
      void this.cb.sendOne('bundle');
      return true;
    }
    if (key === 'Backspace') {
      if (compare) this.cr.unpairOne();
      else void this.cb.takeOne();
      return true;
    }
    return false;
  }

  onKeyUp(key: string): boolean {
    return this.cm.visible ? this.cm.onKeyUp(key) : false;
  }

  onInactive(): void {
    this.cb.cancelDrag();
    this.cr.cancelDrag();
    this.cm.clearKeys();
  }

  update(t: Ticker): void {
    this.backdrop.tick?.(t.deltaMS);
    stack.world.tick?.(t.deltaMS);
    if (this.cb.visible) this.cb.update(t);
    if (this.cr.visible) this.cr.update(t);
    if (this.cm.visible) this.cm.update(t);
  }
}
