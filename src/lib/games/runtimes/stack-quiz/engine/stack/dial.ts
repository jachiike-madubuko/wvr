import { Container, Graphics, Rectangle } from 'pixi.js';
import { theme } from '../block/pack';
import { sfx } from '../core/sfx';
import { tween } from '../core/tween';
import { label } from '../core/ui';
import type { GradeLayer } from '../layers/types';

/** Round button sized by the grade layer. `size` is the full diameter (≥ targetPx). */
export class RoundButton extends Container {
  constructor(glyph: string, size: number, pad: number, onTap: () => void, color = theme.colors.button) {
    super();
    const r = size / 2;
    this.addChild(
      new Graphics().circle(0, 6, r).fill({ color: 0x000000, alpha: 0.35 }),
      new Graphics().circle(0, 0, r).fill(color).stroke({ width: 4, color: 0xffffff, alpha: 0.6 }),
      label(glyph, size * 0.42, 0xffffff, { stroke: { color: 0x000000, width: 5 } }),
    );
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.hitArea = new Rectangle(-r - pad, -r - pad, size + pad * 2, size + pad * 2);
    this.accessible = true;
    this.accessibleTitle = glyph;
    this.on('pointerdown', () => this.scale.set(0.93));
    this.on('pointerup', () => this.scale.set(1));
    this.on('pointerupoutside', () => this.scale.set(1));
    this.on('pointertap', () => {
      sfx.tap();
      onTap();
    });
  }
}

/** A number the player nudges with − / + (and −10 / +10 above 20). Typing digits also sets it. */
export class Dial extends Container {
  value = 0;
  private num;
  private ring: Graphics;
  private far: Container[] = [];
  private typed = '';
  private typedAt = 0;
  private max = 20;

  constructor(private readonly grade: GradeLayer, private readonly onChange: (v: number) => void = () => {}) {
    super();
    const s = grade.targetPx;
    const box = new Graphics().roundRect(-75, -s / 2, 150, s, 26).fill(0xffffff).stroke({ width: 5, color: theme.colors.panelBorder });
    this.ring = new Graphics().roundRect(-86, -s / 2 - 11, 172, s + 22, 32).stroke({ width: 8, color: theme.colors.accent2 });
    this.ring.visible = false;
    this.num = label('0', Math.round(s * 0.62), theme.colors.panel);
    const minus = new RoundButton('−', s, grade.hitPadPx, () => this.nudge(-1));
    minus.x = -75 - 16 - s / 2;
    const plus = new RoundButton('+', s, grade.hitPadPx, () => this.nudge(1));
    plus.x = 75 + 16 + s / 2;
    const m10 = new RoundButton('−10', s * 0.8, grade.hitPadPx, () => this.nudge(-10), 0x445069);
    m10.x = minus.x - s * 0.9 - 12;
    const p10 = new RoundButton('+10', s * 0.8, grade.hitPadPx, () => this.nudge(10), 0x445069);
    p10.x = plus.x + s * 0.9 + 12;
    this.far = [m10, p10];
    this.addChild(this.ring, box, this.num, minus, plus, m10, p10);
    this.accessible = true;
    this.accessibleTitle = 'number dial';
    this.setRange(20);
  }

  /** ±10 buttons show only when the range is well past what is counted one by one. */
  setRange(max: number): void {
    this.max = max;
    for (const b of this.far) b.visible = Dial.isWide(max, this.grade);
  }

  static isWide(max: number, grade: GradeLayer): boolean {
    return max > grade.concreteMax * 2;
  }

  set(v: number): void {
    this.value = Math.max(0, Math.min(this.max, Math.round(v)));
    this.num.text = String(this.value);
    this.accessibleTitle = `number dial, ${this.value}`;
    this.onChange(this.value);
  }

  nudge(d: number): void {
    const before = this.value;
    this.set(this.value + d);
    if (this.value !== before) void tween(this.num, 180, (p) => this.num.scale.set(1 + Math.sin(p * Math.PI) * 0.2));
  }

  /** Digits typed within a second of each other build one number (e.g. 1 then 2 → 12). */
  typeDigit(d: string): void {
    const now = performance.now();
    this.typed = now - this.typedAt < 1000 ? (this.typed + d).slice(-3) : d;
    this.typedAt = now;
    this.set(Number(this.typed));
  }

  glow(on: boolean): void {
    this.ring.visible = on;
    if (on) void tween(this.ring, 1200, (p) => (this.ring.alpha = 0.5 + 0.5 * Math.abs(Math.sin(p * Math.PI * 3))));
  }
}
