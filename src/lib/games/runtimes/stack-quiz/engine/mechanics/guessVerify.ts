// guess-verify: wraps an acting mechanic. Step 1: read the story and GUESS on the dial.
// Step 2: PLAY it (deliver, take out, line up) and press CONFIRM. Confirm reads the proof counter,
// shows guess vs result, and that result is the answer: right → done, wrong → a hint and play on.
// The guess is never judged; only the confirmed result counts toward mastery (pedagogy rule 4).
import { Container, Graphics, Rectangle } from 'pixi.js';
import { theme } from '../block/pack';
import { sfx } from '../core/sfx';
import { wait } from '../core/tween';
import { Button, label } from '../core/ui';
import type { GradeLayer, Observed, PlayTask } from '../layers/types';
import { Dial } from '../stack/dial';

/** What guess-verify needs from the mechanic the player acts the story out in. */
export interface Actable {
  lock(on: boolean): void;
  count(proof: PlayTask['proof']): number;
  pulse(proof: PlayTask['proof']): Promise<void>;
  /** Science tasks: what the child has done so far, for `task.observe`. */
  snapshot?(): Observed;
}

export type Phase = 'guess' | 'act' | 'reveal' | 'done';

export interface RoundResult {
  taskId: string;
  guess: number;
  /** What the proof counter showed at each Confirm. Each one is an answer. */
  built: number[];
  answers: number[];
  correct: boolean;
  hintsUsed: number;
  shown: boolean;
  /** Misconception ids diagnosed on wrong results, in order. */
  misconceptions: string[];
  /** Science tasks: the idea in kid words, shown after the result. */
  note?: string;
}

export interface GuessVerifyEvents {
  onPhase?(p: Phase): void;
  onHint?(text: string): void;
  onCorrect?(r: RoundResult): Promise<void> | void;
  onGuess?(guess: number): void;
  onBuilt?(built: number): void;
  onAnswer?(answer: number, correct: boolean, misconceptionId: string | null, round: Readonly<RoundResult>): void;
}

const BAR_W = 840;
/** With ±10 buttons (numbers above concreteMax) the dial is wider, so the bar widens too. */
const BAR_W_WIDE = 1100;
/**
 * Step 2 (delivering) uses a compact bar parked above the loading bay, so it never covers the ship
 * (parts to pick up) or the bay (where they go). Offsets are from the guess bar's centre.
 */
const ACT_W = 500;
const ACT_H = 130;
const ACT_DX = 380;
const ACT_DY = -55;

export class GuessVerify extends Container {
  phase: Phase = 'done';
  task!: PlayTask;
  readonly dial: Dial;
  private title;
  private chip;
  private lockBtn: Button;
  private confirmBtn: Button;
  private result!: RoundResult;
  private misses = 0;
  private bg = new Graphics();
  private tab = new Graphics();
  private body = new Container();
  private wide = false;
  /** Science tasks: the choice buttons and which one is picked (-1 = none yet). */
  private choiceLayer = new Container();
  private picked = -1;

  constructor(private readonly grade: GradeLayer, private act: Actable, private readonly events: GuessVerifyEvents = {}) {
    super();
    const s = grade.targetPx;
    this.addChild(this.body);
    this.title = label('', 28, 0xffffff);
    this.chip = label('', grade.textPx + 6, theme.colors.text);
    this.dial = new Dial(grade);
    this.lockBtn = new Button('Lock guess', 230, s, () => this.lock(), theme.colors.good, 34);
    this.confirmBtn = new Button('Confirm ✓', 210, s, () => this.confirm(), theme.colors.good, 36);
    this.body.addChild(this.tab, this.bg, this.title, this.chip, this.dial, this.choiceLayer, this.lockBtn, this.confirmBtn);
    this.layout(false, 'guess');
  }

  /** Lay the bar out: the big guess bar (plain or wide dial) or the compact step-2 bar. */
  private layout(wide: boolean, mode: 'guess' | 'act'): void {
    this.wide = wide;
    this.bg.clear();
    this.tab.clear();
    if (mode === 'guess') {
      const w = wide ? BAR_W_WIDE : BAR_W;
      const h = this.grade.targetPx + 40;
      this.body.position.set(0, 0);
      this.bg.roundRect(-w / 2, -h / 2, w, h, 30).fill({ color: theme.colors.panel, alpha: 0.94 }).stroke({ width: 4, color: theme.colors.panelBorder });
      this.tab.roundRect(-w / 2 + 24, -h / 2 - 40, 250, 52, 18).fill(theme.colors.panelBorder);
      this.title.anchor.set(0.5);
      this.title.position.set(-w / 2 + 149, -h / 2 - 16);
      this.dial.x = -170;
      this.lockBtn.x = w / 2 - 150;
    } else {
      this.body.position.set(ACT_DX, ACT_DY);
      this.bg.roundRect(-ACT_W / 2, -ACT_H / 2, ACT_W, ACT_H, 28).fill({ color: theme.colors.panel, alpha: 0.94 }).stroke({ width: 4, color: theme.colors.panelBorder });
      this.title.anchor.set(0, 0.5);
      this.title.position.set(-ACT_W / 2 + 26, -34);
      this.chip.position.set(-ACT_W / 2 + 26, 16);
      this.chip.anchor.set(0, 0.5);
      this.confirmBtn.x = ACT_W / 2 - 125;
      this.confirmBtn.y = 0;
    }
  }

  /** The line shown next to the guess ("Guess 8 · Result 12"). */
  get message(): string {
    return this.chip.visible ? this.chip.text : '';
  }

  /** Swap the mechanic the story is acted out in (collect-build, compare-rows, …). */
  setAct(act: Actable): void {
    this.act = act;
  }

  start(task: PlayTask): void {
    this.task = task;
    this.misses = 0;
    this.result = { taskId: task.id, guess: 0, built: [], answers: [], correct: false, hintsUsed: 0, shown: false, misconceptions: [] };
    this.picked = -1;
    this.chip.style.fontSize = task.choices ? 24 : this.grade.textPx + 6;
    this.dial.setRange(task.max);
    this.dial.set(0);
    this.dial.glow(false);
    this.buildChoices();
    this.enter('guess');
  }

  /** Science tasks: one big button per choice; tapping picks (and re-picks) until Lock guess. */
  private buildChoices(): void {
    for (const c of this.choiceLayer.removeChildren()) c.destroy({ children: true });
    const choices = this.task.choices;
    if (!choices) return;
    const w = 250;
    const gap = 20;
    const total = choices.length * w + (choices.length - 1) * gap;
    choices.forEach((ch, i) => {
      const b = new Button(ch.label, w, this.grade.targetPx, () => this.pick(i), i === this.picked ? theme.colors.accent2 : theme.colors.button, ch.label.length > 8 ? 28 : 34);
      b.x = -total / 2 + w / 2 + i * (w + gap);
      this.choiceLayer.addChild(b);
    });
    this.choiceLayer.x = -125;
  }

  private pick(i: number): void {
    if (this.phase !== 'guess' || !this.task.choices) return;
    this.picked = i;
    this.buildChoices();
  }

  /** Test/debug: pick a choice by index. */
  choose(i: number): void {
    this.pick(i);
  }

  get choice(): number {
    return this.picked;
  }

  /** Keyboard: ↑/↓ and digits drive the guess dial; Enter presses the phase's main button. */
  key(k: string): boolean {
    const choices = this.task?.choices;
    if (choices && this.phase === 'guess') {
      if (k === 'ArrowRight' || k === 'ArrowUp') return this.pick(Math.min(choices.length - 1, this.picked + 1)), true;
      if (k === 'ArrowLeft' || k === 'ArrowDown') return this.pick(Math.max(0, this.picked < 0 ? 0 : this.picked - 1)), true;
      if (/^[1-9]$/.test(k) && Number(k) <= choices.length) return this.pick(Number(k) - 1), true;
    }
    const dialOn = this.phase === 'guess' && !choices;
    if (dialOn && (k === 'ArrowUp' || k === 'ArrowRight')) return this.dial.nudge(1), true;
    if (dialOn && (k === 'ArrowDown' || k === 'ArrowLeft')) return this.dial.nudge(-1), true;
    if (dialOn && /^[0-9]$/.test(k)) return this.dial.typeDigit(k), true;
    if (k === 'Enter') {
      if (this.phase === 'guess') this.lock();
      else if (this.phase === 'act') void this.confirm();
      else return false;
      return true;
    }
    return false;
  }

  /** Test/debug: press a control by name. */
  press(name: 'lock' | 'confirm' | 'plus' | 'minus'): void {
    if (name === 'plus') this.dial.nudge(1);
    else if (name === 'minus') this.dial.nudge(-1);
    else if (name === 'lock') this.lock();
    else void this.confirm();
  }

  /** Interactive controls currently visible, with their hit sizes in design px. */
  controls(): { name: string; w: number; h: number }[] {
    const out: { name: string; w: number; h: number }[] = [];
    const walk = (c: Container) => {
      for (const ch of c.children as Container[]) {
        if (!ch.visible) continue;
        if (ch.eventMode === 'static' && ch.hitArea instanceof Rectangle) out.push({ name: ch.accessibleTitle ?? '?', w: ch.hitArea.width, h: ch.hitArea.height });
        else walk(ch);
      }
    };
    walk(this);
    return out;
  }

  private enter(p: Phase): void {
    this.phase = p;
    const show = (...on: Container[]) => {
      for (const c of [this.dial, this.choiceLayer, this.lockBtn, this.confirmBtn, this.chip]) c.visible = on.includes(c);
    };
    if (p === 'guess') {
      this.layout(this.task.choices ? true : Dial.isWide(this.task.max, this.grade), 'guess');
      this.lockBtn.setLabel(this.task.mechanic === 'crane-move' ? 'Start ▶' : 'Lock guess');
      this.chip.anchor.set(0.5);
      this.chip.position.set(-120, 0);
      this.title.text = 'Your guess';
      show(this.task.choices ? this.choiceLayer : this.dial, this.lockBtn);
      this.act.lock(true);
    } else if (p === 'act') {
      this.layout(this.wide, 'act');
      this.title.text = this.task.actTitle ?? 'Deliver!';
      this.chip.text = this.task.choices ? `Guess: ${this.task.choices[this.result.guess].label}` : `Your guess: ${this.result.guess}`;
      show(this.chip, this.confirmBtn);
      this.act.lock(false);
    } else if (p === 'reveal') {
      this.layout(this.wide, 'act');
      this.title.text = 'Look!';
      show(this.chip);
      this.act.lock(true);
    } else {
      this.layout(this.wide, 'act');
      this.title.text = '';
      this.chip.text = this.task.choices ? 'You saw it!' : 'Exactly!';
      show(this.chip);
      this.act.lock(true);
    }
    this.events.onPhase?.(p);
  }

  private lock(): void {
    if (this.phase !== 'guess') return;
    if (this.task.choices && this.picked < 0) return;
    this.result.guess = this.task.choices ? this.picked : this.dial.value;
    this.events.onGuess?.(this.result.guess);
    this.enter('act');
  }

  /** Step 2's end: read the proof counter, show guess vs result, then finish or help. */
  private async confirm(): Promise<void> {
    if (this.phase !== 'act') return;
    if (this.task.choices) return this.confirmChoice();
    const got = this.act.count(this.task.proof);
    this.result.built.push(got);
    this.result.answers.push(got);
    this.events.onBuilt?.(got);
    this.enter('reveal');
    const g = this.result.guess;
    this.chip.text = g === got ? `Your guess was right: ${got}!` : `Guess ${g}  ·  Result ${got}`;
    await this.act.pulse(this.task.proof);
    await wait(this, 400);
    // enter() changes phase; re-read it after the await (the player may have left).
    if (this.destroyed || (this.phase as Phase) !== 'reveal') return;

    if (got === this.task.answer) {
      this.result.correct = true;
      this.events.onAnswer?.(got, true, null, this.result);
      sfx.correct();
      this.enter('done');
      await this.events.onCorrect?.(this.result);
      return;
    }

    this.misses++;
    const diag = this.task.diagnose?.(got) ?? null;
    if (diag) this.result.misconceptions.push(diag.id);
    sfx.wrong();
    this.result.hintsUsed++;
    // Back to playing: the delivery stays where it is, so the fix is a nudge, not a restart.
    this.enter('act');
    if (this.misses >= this.grade.showAfterMisses) {
      this.result.shown = true;
      void this.act.pulse(this.task.proof);
      this.events.onHint?.(`It should be ${this.task.answer}. ${diag?.hint ?? this.task.hint}`);
    } else if (this.misses >= this.grade.hintAfterMisses) {
      this.events.onHint?.(`Let's look again! ${diag?.hint ?? this.task.hint}`);
    }
    this.events.onAnswer?.(got, false, diag?.id ?? null, this.result);
  }

  /**
   * Science tasks: the scene shows what happens. If the child did the experiment as asked, the truth
   * is revealed; if their guess differed, that is logged as a wrong answer (with its misconception) and
   * the result is logged as the right one. Seeing it is the lesson, so a wrong guess never blocks play.
   */
  private async confirmChoice(): Promise<void> {
    const t = this.task;
    const happened = t.observe!(this.act.snapshot!());
    if (happened !== t.answer) {
      // Not the experiment this task asks for (or nothing to see yet): say what to do, keep playing.
      this.events.onHint?.(t.hint);
      return;
    }
    const guess = this.result.guess;
    const labels = t.choices!;
    this.result.built.push(happened);
    this.events.onBuilt?.(happened);
    this.enter('reveal');
    this.chip.text = guess === happened ? 'You guessed it!' : `Look: ${labels[happened].label}`;
    await this.act.pulse(t.proof);
    await wait(this, 400);
    if (this.destroyed || (this.phase as Phase) !== 'reveal') return;

    let note = t.explain ?? '';
    if (guess !== happened) {
      const diag = t.diagnoseGuess?.(guess) ?? null;
      this.result.answers.push(guess);
      if (diag) {
        this.result.misconceptions.push(diag.id);
        note = `${diag.hint} ${note}`.trim();
      }
      this.result.hintsUsed++;
      this.events.onAnswer?.(guess, false, diag?.id ?? null, this.result);
    }
    this.result.answers.push(happened);
    this.result.correct = true;
    this.result.note = note;
    this.events.onAnswer?.(happened, true, null, this.result);
    sfx.correct();
    this.enter('done');
    await this.events.onCorrect?.(this.result);
  }
}
