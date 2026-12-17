import { Circle, Container, Graphics, Ticker, type FederatedPointerEvent } from 'pixi.js';
import { learner, levels, theme } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { host } from '../core/host';
import { snap, stepTick, tickCount, tickIndex, valueAt, valueFromX, xFor, type LineSpec } from '../core/numberline';
import { saveStars } from '../core/save';
import { go, Scene } from '../core/scene';
import { sfx } from '../core/sfx';
import { speak } from '../core/speech';
import { easeInOutCubic, easeOutBack, tween, wait } from '../core/tween';
import type { Backdrop, Hero, Level, Problem } from '../core/types';
import { Button, iconButton, label, panel } from '../core/ui';
import { ResultScene } from './ResultScene';
import { TitleScene } from './TitleScene';

const X0 = 200;
const X1 = 1080;
const LINE_Y = 430;
const HERO_X = 110;
const HERO_Y = 560;

const spec = (p: Problem): LineSpec => ({ min: p.line!.min, max: p.line!.max, divisions: p.line!.divisions });

/** "3/4" for value index 3 of 4 parts, "1" for whole numbers. Never reduced, so the cut count stays visible. */
function tickText(s: LineSpec, i: number): string {
  const den = Math.round(s.divisions / (s.max - s.min));
  const num = i + Math.round(s.min * den);
  return num % den === 0 ? String(num / den) : `${num}/${den}`;
}

/**
 * Number-line mechanic: place the marker on a value. Pointer: drag the pin or tap the line.
 * Keyboard (while this block is active and focused): ArrowLeft/Right one tick, Home/End the ends,
 * Enter or Space locks in. Escape and Tab are never consumed. Wrong answers are gentle: a hint
 * (tick labels) after the first miss, the right tick glows after the second. No timer, no lives.
 */
export class NumberLineScene extends Scene {
  private level: Level;
  private problem!: Problem;
  private prev?: Problem;
  private fuel = 0;
  private problemsWithMiss = 0;
  private missesThis = 0;
  private locked = true;
  private launching = false;
  private dragging = false;
  private value = 0;
  private t = 0;

  private backdrop!: Backdrop;
  private hero!: Hero;
  private prompt!: ReturnType<typeof label>;
  private hintText!: ReturnType<typeof label>;
  private lineLayer = new Container();
  private marker = new Container();
  private glow = new Graphics();
  private segs: Graphics[] = [];

  constructor(private levelIndex: number) {
    super();
    this.level = levels[levelIndex];
  }

  onEnter(): void {
    if (host.debug) (window as unknown as { __play?: unknown }).__play = this.debugApi();
    this.backdrop = theme.backdrop(DESIGN_W, DESIGN_H);
    this.addChild(this.backdrop);

    this.hero = theme.hero();
    this.hero.position.set(HERO_X, HERO_Y);
    this.hero.scale.set(0.8);
    this.addChild(this.hero);

    const box = panel(640, 150);
    box.position.set(DESIGN_W / 2, 105);
    this.prompt = label('', 84);
    this.prompt.position.copyFrom(box.position);
    this.hintText = label('', 34, theme.colors.accent2, { wordWrap: true, wordWrapWidth: 900 });
    this.hintText.position.set(DESIGN_W / 2, 250);
    this.addChild(box, this.prompt, this.hintText);

    this.addChild(this.lineLayer, this.glow);
    this.buildMarker();
    this.buildMeter();
    this.addChild(this.marker);

    const lock = new Button('Lock in', 250, 90, () => this.confirm(), theme.colors.good, 40);
    lock.position.set(DESIGN_W - 170, 570);
    const home = iconButton('🏠', () => go(new TitleScene()), 42);
    home.position.set(70, 70);
    const say = iconButton('🔊', () => speak(this.problem.speech), 42);
    say.position.set(DESIGN_W - 70, 70);
    this.addChild(lock, home, say);

    // The scene itself listens for movement so a drag survives leaving the pin.
    this.eventMode = 'static';
    this.on('globalpointermove', (e: FederatedPointerEvent) => {
      if (this.dragging) this.setValue(valueFromX(spec(this.problem), this.toLocal(e.global).x, X0, X1));
    });

    this.nextProblem();
  }

  private buildMarker(): void {
    const pin = new Graphics()
      .roundRect(-4, -78, 8, 78, 3)
      .fill(0xffffff)
      .circle(0, -92, 26)
      .fill(theme.colors.accent2)
      .stroke({ width: 5, color: 0xffffff });
    this.marker.addChild(pin);
    this.marker.eventMode = 'static';
    this.marker.cursor = 'grab';
    this.marker.hitArea = new Circle(0, -70, 60);
    this.marker.accessible = true;
    this.marker.accessibleTitle = 'Number line pin. Use left and right arrow keys, then Enter.';
    const start = (e: FederatedPointerEvent) => {
      this.dragging = true;
      this.setValue(valueFromX(spec(this.problem), this.toLocal(e.global).x, X0, X1));
    };
    const end = () => {
      this.dragging = false;
    };
    this.marker.on('pointerdown', start);
    this.marker.on('pointerup', end);
    this.marker.on('pointerupoutside', end);
    // Tapping the line itself places the pin there and starts a drag.
    const track = new Graphics().rect(X0 - 40, LINE_Y - 70, X1 - X0 + 80, 140).fill({ color: 0xffffff, alpha: 0.001 });
    track.eventMode = 'static';
    track.cursor = 'pointer';
    track.on('pointerdown', start);
    track.on('pointerup', end);
    track.on('pointerupoutside', end);
    this.addChildAt(track, this.children.length);
  }

  private buildMeter(): void {
    const n = this.level.goalCount;
    const w = 56;
    const gap = 8;
    const total = n * w + (n - 1) * gap;
    const holder = new Container();
    holder.position.set(DESIGN_W / 2 - 60 - total / 2, 655);
    for (let i = 0; i < n; i++) {
      const s = new Graphics().roundRect(0, -16, w, 32, 12).fill(0x1b2340).stroke({ width: 3, color: theme.colors.panelBorder });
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
    this.segs[i].clear().roundRect(0, -16, 56, 32, 12).fill(theme.colors.good).stroke({ width: 3, color: 0xffffff, alpha: 0.7 });
  }

  private drawLine(showLabels: boolean): void {
    const s = spec(this.problem);
    this.lineLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
    const g = new Graphics();
    g.roundRect(X0 - 6, LINE_Y - 5, X1 - X0 + 12, 10, 5).fill(0xffffff);
    for (let i = 0; i < tickCount(s); i++) {
      const x = xFor(s, valueAt(s, i), X0, X1);
      const major = i === 0 || i === s.divisions || Number.isInteger(valueAt(s, i));
      g.rect(x - 3, LINE_Y - (major ? 34 : 22), 6, major ? 68 : 44).fill(0xffffff);
    }
    this.lineLayer.addChild(g);
    for (let i = 0; i < tickCount(s); i++) {
      const isEnd = i === 0 || i === s.divisions;
      if (!isEnd && !showLabels) continue;
      const t = label(tickText(s, i), isEnd ? 40 : 28, 0xffffff, { stroke: { color: 0x000000, width: 6 } });
      t.position.set(xFor(s, valueAt(s, i), X0, X1), LINE_Y + 70);
      this.lineLayer.addChild(t);
    }
  }

  private setValue(v: number): void {
    const next = snap(spec(this.problem), v);
    if (next === this.value) return;
    this.value = next;
    sfx.tap();
    this.marker.x = xFor(spec(this.problem), next, X0, X1);
  }

  private nextProblem(): void {
    this.missesThis = 0;
    this.problem = this.level.problem(this.prev);
    this.prev = this.problem;
    this.prompt.text = this.problem.prompt;
    this.prompt.scale.set(1);
    this.prompt.scale.set(Math.min(1, 580 / this.prompt.width));
    this.hintText.text = '';
    this.glow.clear();
    if (learner.autoSpeak) speak(this.problem.speech);
    this.drawLine(false);
    this.value = valueAt(spec(this.problem), 0);
    this.marker.position.set(xFor(spec(this.problem), this.value, X0, X1), LINE_Y);
    this.marker.scale.set(0);
    void tween(this, 380, (v) => this.marker.scale.set(v), easeOutBack).then(() => {
      this.locked = false;
    });
  }

  private async confirm(): Promise<void> {
    if (this.locked || this.launching) return;
    const s = spec(this.problem);
    if (tickIndex(s, this.value) === tickIndex(s, this.problem.line!.target)) {
      this.locked = true;
      sfx.correct();
      const y0 = this.marker.y;
      await tween(this, 420, (v) => (this.marker.y = y0 - Math.sin(v * Math.PI) * 50));
      if (this.destroyed) return;
      this.marker.y = y0;
      this.fillSeg(this.fuel);
      this.fuel++;
      void tween(this, 300, (v) => this.hero.scale.set(0.8 + Math.sin(v * Math.PI) * 0.1));
      if (this.fuel >= this.level.goalCount) await this.finish();
      else {
        await wait(this, 200);
        if (!this.destroyed) this.nextProblem();
      }
      return;
    }
    sfx.wrong();
    if (this.missesThis === 0) this.problemsWithMiss++;
    this.missesThis++;
    if (this.missesThis >= learner.hintAfterMisses) {
      this.drawLine(true);
      if (this.problem.hint?.kind === 'text') this.hintText.text = this.problem.hint.text;
    }
    if (learner.glowAfterMisses !== null && this.missesThis >= learner.glowAfterMisses) {
      const x = xFor(s, this.problem.line!.target, X0, X1);
      this.glow.clear().circle(x, LINE_Y, 30).stroke({ width: 8, color: 0xffffff, alpha: 0.95 });
    }
    const x0 = this.marker.x;
    this.locked = true;
    await tween(this, 320, (v) => (this.marker.x = x0 + Math.sin(v * Math.PI * 6) * 10 * (1 - v)));
    if (this.destroyed) return;
    this.marker.x = x0;
    this.locked = false;
  }

  private async finish(): Promise<void> {
    this.launching = true;
    this.prompt.text = theme.winLine;
    this.prompt.style.fontSize = 56;
    this.prompt.scale.set(1);
    this.hintText.text = '';
    sfx.launch();
    const dest = theme.destination(this.levelIndex, 110);
    dest.position.set(1030, 330);
    dest.scale.set(0);
    this.addChild(dest);
    void tween(this, 700, (v) => dest.scale.set(v), easeOutBack);
    const sx = this.hero.x;
    const sy = this.hero.y;
    await tween(
      this,
      1400,
      (v) => this.hero.position.set(sx + (930 - sx) * v, sy + (360 - sy) * v - Math.sin(v * Math.PI) * 120),
      easeInOutCubic,
    );
    if (this.destroyed) return;
    const stars = this.problemsWithMiss <= 1 ? 3 : this.problemsWithMiss <= 4 ? 2 : 1;
    saveStars(this.level.id, stars);
    host.onComplete?.({ levelId: this.level.id, stars, missedProblems: this.problemsWithMiss });
    await wait(this, 450);
    if (!this.destroyed) go(new ResultScene(this.levelIndex, stars));
  }

  onKey(key: string): boolean {
    const s = this.problem ? spec(this.problem) : null;
    if (!s) return false;
    if (key === 'ArrowLeft') return this.step(-1);
    if (key === 'ArrowRight') return this.step(1);
    if (key === 'Home') {
      this.setValue(s.min);
      return true;
    }
    if (key === 'End') {
      this.setValue(s.max);
      return true;
    }
    if (key === 'Enter' || key === ' ') {
      void this.confirm();
      return true;
    }
    return false;
  }

  private step(dir: -1 | 1): boolean {
    this.setValue(stepTick(spec(this.problem), this.value, dir));
    return true;
  }

  onInactive(): void {
    this.dragging = false;
  }

  update(t: Ticker): void {
    this.t += t.deltaMS;
    this.backdrop.tick?.(t.deltaMS);
    if (!this.launching) this.hero.y = HERO_Y + Math.sin(this.t / 500) * 5;
    if (this.hero.flame) this.hero.flame.scale.y = 1 + Math.sin(this.t / 60) * 0.18;
  }

  destroy(options?: Parameters<Scene['destroy']>[0]): void {
    this.dragging = false;
    const w = window as unknown as { __play?: { scene?: unknown } };
    if (w.__play?.scene === this) delete w.__play;
    super.destroy(options);
  }

  /** Test hook, exposed only when the host passes debug: true. */
  private debugApi() {
    const self = this;
    return {
      scene: self,
      get level() {
        return self.level;
      },
      get problem() {
        return self.problem;
      },
      get value() {
        return self.value;
      },
      get fuel() {
        return self.fuel;
      },
      get missesThis() {
        return self.missesThis;
      },
      get locked() {
        return self.locked;
      },
      get dragging() {
        return self.dragging;
      },
      clientPointForValue(v: number) {
        const canvas = document.querySelector('canvas') as HTMLCanvasElement;
        const r = canvas.getBoundingClientRect();
        const local = { x: xFor(spec(self.problem), v, X0, X1), y: LINE_Y - 70 };
        const g = self.toGlobal(local);
        return { x: r.left + g.x * (r.width / canvas.clientWidth), y: r.top + g.y * (r.height / canvas.clientHeight) };
      },
    };
  }
}
