import { Circle, Container, Graphics, Text, Ticker } from 'pixi.js';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { host } from '../core/host';
import { saveStars } from '../core/save';
import { go, Scene } from '../core/scene';
import { sfx } from '../core/sfx';
import { speak } from '../core/speech';
import { easeInOutCubic, easeOutBack, tween, wait } from '../core/tween';
import type { Backdrop, Hero, Hint, Level, Problem } from '../core/types';
import { iconButton, label, panel } from '../core/ui';
import { learner, levels, theme } from '../block/pack';
import { ResultScene } from './ResultScene';
import { TitleScene } from './TitleScene';

interface Pickup {
  node: Container;
  homeX: number;
  homeY: number;
  phase: number;
  choice: string;
  correct: boolean;
  dead: boolean;
  busy: boolean;
  glowing: boolean;
}

const HERO_X = 170;
const HERO_Y = 520;
const ORB_Y = 450;
const ORB_XS = [430, 700, 970];

export class PlayScene extends Scene {
  private level: Level;
  private problem!: Problem;
  private prev?: Problem;
  private fuel = 0;
  private problemsWithMiss = 0;
  private missesThis = 0;
  private locked = true;
  private launching = false;
  private t = 0;

  private backdrop!: Backdrop;
  private hero!: Hero;
  private prompt!: Text;
  private hintBox = new Container();
  private selRing = new Graphics();
  private pickups: Pickup[] = [];
  private segs: Graphics[] = [];

  constructor(private levelIndex: number) {
    super();
    this.level = levels[levelIndex];
  }

  onEnter(): void {
    // Test hook, opt-in by the host (BlockOptions.debug). Off by default, including in production.
    if (host.debug) (window as unknown as { __play?: PlayScene }).__play = this;
    this.backdrop = theme.backdrop(DESIGN_W, DESIGN_H);
    this.addChild(this.backdrop);

    this.hero = theme.hero();
    this.hero.position.set(HERO_X, HERO_Y);
    this.addChild(this.hero);

    const box = panel(640, 150);
    box.position.set(DESIGN_W / 2, 105);
    this.prompt = label('', 88);
    this.prompt.position.copyFrom(box.position);
    this.addChild(box, this.prompt);

    this.hintBox.position.set(DESIGN_W / 2, 255);
    this.addChild(this.hintBox);

    this.buildMeter();
    this.selRing.circle(0, 0, learner.orbRadius + 20).stroke({ width: 6, color: 0xffffff, alpha: 0.95 });
    this.selRing.visible = false;
    this.addChild(this.selRing);

    const home = iconButton('🏠', () => go(new TitleScene()), 42);
    home.position.set(70, 70);
    const say = iconButton('🔊', () => speak(this.problem.speech), 42);
    say.position.set(DESIGN_W - 70, 70);
    this.addChild(home, say);

    this.nextProblem();
  }

  private buildMeter(): void {
    const n = this.level.goalCount;
    const w = 56;
    const gap = 8;
    const total = n * w + (n - 1) * gap;
    const holder = new Container();
    holder.position.set(DESIGN_W / 2 + 80 - total / 2, 655);
    for (let i = 0; i < n; i++) {
      const s = new Graphics().roundRect(0, -16, w, 32, 12).fill({ color: 0x1b2340 }).stroke({ width: 3, color: theme.colors.panelBorder });
      s.x = i * (w + gap);
      this.segs.push(s);
      holder.addChild(s);
    }
    const lab = label(theme.meterLabel, 28, theme.colors.accent2, { stroke: { color: theme.colors.panel, width: 6 } });
    lab.anchor.set(1, 0.5);
    lab.position.set(-18, 0);
    holder.addChild(lab);
    this.addChild(holder);
  }

  private fillSeg(i: number): void {
    const w = 56;
    this.segs[i]
      .clear()
      .roundRect(0, -16, w, 32, 12)
      .fill(theme.colors.good)
      .stroke({ width: 3, color: 0xffffff, alpha: 0.7 });
  }

  private selected = -1;

  onKey(key: string): boolean {
    const n = this.pickups.length;
    if (key >= '1' && key <= '3') {
      const p = this.pickups[Number(key) - 1];
      if (p) void this.choose(p);
      return true;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      if (n === 0) return true;
      const dir = key === 'ArrowRight' ? 1 : -1;
      this.selected = this.selected < 0 ? (dir > 0 ? 0 : n - 1) : (this.selected + dir + n) % n;
      return true;
    }
    if (key === 'Enter' || key === ' ') {
      const p = this.pickups[this.selected];
      if (p) void this.choose(p);
      return true;
    }
    return false;
  }

  private clearPickups(): void {
    this.pickups.forEach((p) => p.node.destroy({ children: true }));
    this.pickups = [];
    this.selected = -1;
  }

  private nextProblem(): void {
    this.clearPickups();
    this.hintBox.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.missesThis = 0;
    this.problem = this.level.problem(this.prev);
    this.prev = this.problem;
    this.prompt.text = this.problem.prompt;
    this.prompt.scale.set(1);
    this.prompt.scale.set(Math.min(1, 580 / this.prompt.width));
    if (learner.autoSpeak) speak(this.problem.speech);

    this.problem.choices.forEach((choice, i) => {
      const node = new Container();
      const body = theme.pickup(learner.orbRadius, i + this.fuel);
      const txt = label(choice, choice.length > 3 ? 48 : 60, 0xffffff, { stroke: { color: 0x000000, width: 7 } });
      const badge = label(String(i + 1), 26, 0xffffff, { stroke: { color: 0x000000, width: 6 } });
      badge.position.set(0, learner.orbRadius + 26);
      node.addChild(body, txt, badge);
      node.position.set(ORB_XS[i], ORB_Y);
      node.eventMode = 'static';
      node.cursor = 'pointer';
      node.hitArea = new Circle(0, 0, learner.orbRadius + 14);
      node.accessible = true;
      node.accessibleTitle = `Answer ${choice}`;
      const p: Pickup = {
        node,
        homeX: ORB_XS[i],
        homeY: ORB_Y,
        phase: i * 1.7,
        choice,
        correct: choice === this.problem.answer,
        dead: false,
        busy: true,
        glowing: false,
      };
      node.on('pointertap', () => void this.choose(p));
      node.scale.set(0);
      this.addChild(node);
      this.pickups.push(p);
      void wait(this, i * 90)
        .then(() => tween(this, 380, (v) => node.scale.set(v), easeOutBack))
        .then(() => {
          p.busy = false;
          if (i === this.problem.choices.length - 1) this.locked = false;
        });
    });
  }

  private async choose(p: Pickup): Promise<void> {
    if (this.locked || p.dead || p.busy) return;
    if (p.correct) {
      this.locked = true;
      p.busy = true;
      sfx.correct();
      const sx = p.node.x;
      const sy = p.node.y;
      await tween(
        this,
        520,
        (v) => {
          p.node.position.set(sx + (this.hero.x - sx) * v, sy + (this.hero.y - 20 - sy) * v);
          p.node.scale.set(1 - 0.75 * v);
        },
        easeInOutCubic,
      );
      if (this.destroyed) return;
      p.node.visible = false;
      this.fillSeg(this.fuel);
      this.fuel++;
      void tween(this, 300, (v) => this.hero.scale.set(1 + Math.sin(v * Math.PI) * 0.12));
      if (this.fuel >= this.level.goalCount) {
        await this.finish();
      } else {
        await wait(this, 150);
        if (!this.destroyed) this.nextProblem();
      }
    } else {
      sfx.wrong();
      p.dead = true;
      p.busy = true;
      p.node.alpha = 0.4;
      if (this.missesThis === 0) this.problemsWithMiss++;
      this.missesThis++;
      if (this.missesThis >= learner.hintAfterMisses) this.showHint(this.problem.hint);
      if (learner.glowAfterMisses !== null && this.missesThis >= learner.glowAfterMisses) this.glowCorrect();
      const x0 = p.node.x;
      await tween(this, 360, (v) => (p.node.x = x0 + Math.sin(v * Math.PI * 6) * 14 * (1 - v)));
      p.node.x = x0;
      p.busy = false;
    }
  }

  private glowCorrect(): void {
    const c = this.pickups.find((p) => p.correct);
    if (!c || c.glowing) return;
    c.glowing = true;
    const ring = new Graphics().circle(0, 0, learner.orbRadius + 12).stroke({ width: 8, color: 0xffffff, alpha: 0.9 });
    c.node.addChildAt(ring, 0);
    void tween(c.node, 2400, (v) => (ring.alpha = 0.4 + 0.6 * Math.abs(Math.sin(v * Math.PI * 4))));
  }

  private showHint(hint?: Hint): void {
    this.hintBox.removeChildren().forEach((c) => c.destroy({ children: true }));
    if (!hint) return;
    if (hint.kind === 'text') {
      this.hintBox.addChild(label(hint.text, 36, theme.colors.accent2, { wordWrap: true, wordWrapWidth: 900 }));
      return;
    }
    if (hint.kind === 'bars') {
      const W = 480;
      const H = 34;
      const gap = 14;
      const g = new Graphics();
      hint.rows.forEach((row, ri) => {
        const sw = W / row.den;
        const y = ri * (H + gap);
        for (let i = 0; i < row.den; i++) {
          let tone: number | null = null;
          let acc = 0;
          for (const part of row.parts) {
            if (i < acc + part.n) {
              tone = part.tone;
              break;
            }
            acc += part.n;
          }
          const color = tone === null ? 0x1b2030 : tone === 0 ? theme.colors.accent : theme.colors.accent2;
          g.rect(-W / 2 + i * sw + 2, y, sw - 4, H).fill(color).stroke({ width: 3, color: 0xffffff, alpha: 0.6 });
        }
      });
      g.position.set(0, -((hint.rows.length - 1) * (H + gap)) / 2);
      this.hintBox.addChild(g);
      return;
    }
    const { a, b, op } = hint;
    const total = op === '+' ? a + b : a;
    const d = 32;
    const gap = 10;
    const perRow = 10;
    const rows = Math.ceil(total / perRow);
    const rowW = Math.min(total, perRow) * (d + gap) - gap;
    const g = new Graphics();
    for (let i = 0; i < total; i++) {
      const r = Math.floor(i / perRow);
      const c = i % perRow;
      const x = -rowW / 2 + c * (d + gap) + d / 2;
      const y = r * (d + gap);
      const isB = op === '+' ? i >= a : i >= a - b;
      const color = isB ? theme.colors.accent2 : theme.colors.accent;
      g.circle(x, y, d / 2).fill({ color, alpha: op === '-' && isB ? 0.25 : 1 });
    }
    g.position.set(0, -((rows - 1) * (d + gap)) / 2);
    this.hintBox.addChild(g);
  }

  private async finish(): Promise<void> {
    this.launching = true;
    this.clearPickups();
    this.hintBox.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.prompt.text = theme.winLine;
    this.prompt.style.fontSize = 56;
    this.prompt.scale.set(1);
    sfx.launch();

    const dest = theme.destination(this.levelIndex, 120);
    dest.position.set(1040, 400);
    dest.scale.set(0);
    this.addChild(dest);
    void tween(this, 700, (v) => dest.scale.set(v), easeOutBack);

    const sx = this.hero.x;
    const sy = this.hero.y;
    const ex = dest.x - 40;
    const ey = dest.y + 10;
    if (theme.heroTilt !== false) this.hero.rotation = Math.atan2(ex - sx, -(ey - sy)) * 0.9;
    await tween(
      this,
      1700,
      (v) => {
        this.hero.position.set(sx + (ex - sx) * v, sy + (ey - sy) * v - Math.sin(v * Math.PI) * 140);
        this.hero.scale.set(1 - 0.55 * v);
      },
      easeInOutCubic,
    );
    if (this.destroyed) return;

    const stars = this.problemsWithMiss <= 1 ? 3 : this.problemsWithMiss <= 4 ? 2 : 1;
    saveStars(this.level.id, stars);
    host.onComplete?.({ levelId: this.level.id, stars, missedProblems: this.problemsWithMiss });
    await wait(this, 450);
    if (!this.destroyed) go(new ResultScene(this.levelIndex, stars));
  }

  destroy(options?: Parameters<Scene['destroy']>[0]): void {
    const w = window as unknown as { __play?: PlayScene };
    if (w.__play === this) delete w.__play;
    super.destroy(options);
  }

  update(t: Ticker): void {
    this.t += t.deltaMS;
    this.backdrop.tick?.(t.deltaMS);
    for (const p of this.pickups) {
      if (!p.busy) p.node.y = p.homeY + Math.sin(this.t / 600 + p.phase) * 12;
    }
    if (!this.launching) this.hero.y = HERO_Y + Math.sin(this.t / 500) * 6;
    const sel = this.pickups[this.selected];
    this.selRing.visible = Boolean(sel && !sel.dead);
    if (sel) this.selRing.position.set(sel.node.x, sel.node.y);
    if (this.hero.flame) this.hero.flame.scale.y = 1 + Math.sin(this.t / 60) * 0.18;
  }
}
