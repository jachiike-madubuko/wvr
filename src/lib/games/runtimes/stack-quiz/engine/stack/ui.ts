import { Container, Graphics, type Text } from 'pixi.js';
import { stack, theme } from '../block/pack';
import { sfx } from '../core/sfx';
import { speak } from '../core/speech';
import { easeOutBack, tween } from '../core/tween';
import { iconButton, label } from '../core/ui';

/** Speaks if sound is on and read-aloud is enabled. Read-aloud is best effort and never blocks play. */
export function say(text: string): void {
  if (stack?.grade.readAloud === 'off' || sfx.muted) return;
  speak(text);
}

/**
 * Big live count with a small picture of what is being counted. Never shows an operator.
 * With parts (crate + single icons), it also shows how many crates and singles make the value.
 */
export class Counter extends Container {
  private num;
  private icon: Container;
  private bg = new Graphics();
  private parts: { root: Container; bundles: Text; units: Text } | null = null;
  private n = -1;
  constructor(icon: Container, color: number = theme.colors.accent2) {
    super();
    this.icon = icon;
    icon.scale.set(0.5);
    icon.position.set(-50, 0);
    this.num = label('0', 64, color, { stroke: { color: 0x000000, width: 6 } });
    this.addChild(this.bg, icon, this.num);
    this.layout();
    this.accessible = true;
  }

  private layout(): void {
    const w = this.parts ? 300 : 190;
    this.bg.clear().roundRect(-w / 2, -50, w, 100, 30).fill({ color: theme.colors.panel, alpha: 0.92 }).stroke({ width: 4, color: theme.colors.panelBorder });
    this.icon.visible = !this.parts;
    this.num.position.set(this.parts ? 75 : 35, 2);
  }

  set(n: number, parts?: { bundles: number; units: number }): void {
    if (this.parts && parts) {
      this.parts.bundles.text = String(parts.bundles);
      this.parts.units.text = String(parts.units);
    }
    if (n === this.n) return;
    const first = this.n < 0;
    this.n = n;
    this.num.text = String(n);
    this.accessibleTitle = parts && this.parts ? `${n}: ${parts.bundles} crates and ${parts.units} singles` : `${n}`;
    if (!first) void tween(this.num, 260, (p) => this.num.scale.set(1 + Math.sin(p * Math.PI) * 0.35), easeOutBack);
  }

  setIcon(icon: Container): void {
    const i = this.getChildIndex(this.icon);
    this.icon.destroy({ children: true });
    icon.scale.set(0.5);
    icon.position.set(-50, 0);
    this.addChildAt(icon, i);
    this.icon = icon;
    this.layout();
  }

  /** [crateIcon, singleIcon] shows the crates/singles breakdown; null hides it. */
  setParts(icons: [Container, Container] | null): void {
    if (this.parts) {
      this.parts.root.destroy({ children: true });
      this.parts = null;
    }
    if (icons) {
      const root = new Container();
      const row = (ic: Container, y: number) => {
        ic.scale.set(0.34);
        ic.position.set(-120, y);
        const t = label('0', 34, 0xffffff);
        t.anchor.set(0, 0.5);
        t.position.set(-92, y);
        root.addChild(ic, t);
        return t;
      };
      const bundles = row(icons[0], -22);
      const units = row(icons[1], 24);
      root.addChild(new Graphics().rect(-12, -36, 3, 72).fill({ color: 0xffffff, alpha: 0.3 }));
      this.addChild(root);
      this.parts = { root, bundles, units };
    }
    this.n = -1;
    this.layout();
  }

  /** Draws the eye to this counter (used when it proves an answer). */
  pulse(times = 3): Promise<void> {
    return tween(this, 450 * times, (p) => this.scale.set(1 + Math.abs(Math.sin(p * Math.PI * times)) * 0.18));
  }
  get value(): number {
    return this.n;
  }
}

/** The instruction bar at the top, with a read-aloud button. */
export class PromptBar extends Container {
  private text;
  private bg = new Graphics();
  private speaker;
  private spoken = '';
  /** Positioned by its top edge (y = top), so taller stories grow downward, never off screen. */
  constructor(private readonly w = 620, size = 34) {
    super();
    const hasSpeaker = stack?.grade.readAloud !== 'off';
    this.text = label('', size, theme.colors.text, { wordWrap: true, wordWrapWidth: w - (hasSpeaker ? 140 : 64), lineHeight: size * 1.2 });
    this.text.x = hasSpeaker ? 30 : 0;
    this.speaker = iconButton('🔊', () => say(this.spoken), 34);
    this.speaker.x = -w / 2 + 50;
    this.speaker.accessibleTitle = 'Read aloud';
    this.speaker.visible = hasSpeaker;
    this.addChild(this.bg, this.text, this.speaker);
  }
  /** One sentence per line, so a story never breaks mid-sentence. */
  set(text: string, speech = text): void {
    this.text.text = text.replace(/([.!?])\s+/g, '$1\n');
    this.spoken = speech;
    const h = Math.max(100, this.text.height + 24);
    this.bg.clear().roundRect(-this.w / 2, 0, this.w, h, 30).fill({ color: theme.colors.panel, alpha: 0.92 }).stroke({ width: 4, color: theme.colors.panelBorder });
    this.text.y = this.speaker.y = h / 2;
  }
  get bottom(): number {
    return this.y + this.bg.height;
  }
}

/** Caption strip used by the hook. */
export class CaptionBar extends Container {
  private text;
  constructor() {
    super();
    this.addChild(new Graphics().roundRect(-560, -48, 1120, 96, 28).fill({ color: 0x000000, alpha: 0.55 }));
    this.text = label('', 40, 0xffffff, { wordWrap: true, wordWrapWidth: 1060 });
    this.addChild(this.text);
    this.alpha = 0;
  }
  show(text: string): void {
    this.text.text = text;
    this.alpha = 1;
    this.text.alpha = 0;
    void tween(this.text, 300, (p) => (this.text.alpha = p));
  }
}

/** Bolt's speech bubble (hints). Tail points down-left toward the hero. */
export class SpeechBubble extends Container {
  private text;
  private bg = new Graphics();
  constructor(private readonly w = 460, size = 30) {
    super();
    this.text = label('', size, theme.colors.panel, { wordWrap: true, wordWrapWidth: w - 40, lineHeight: size * 1.2 });
    this.addChild(this.bg, this.text);
    this.visible = false;
  }
  show(text: string): void {
    this.text.text = text;
    const h = Math.max(80, this.text.height + 36);
    this.bg.clear().roundRect(-this.w / 2, -h / 2, this.w, h, 26).fill(0xffffff).stroke({ width: 4, color: theme.colors.panelBorder });
    this.bg.poly([-40, h / 2 - 2, -10, h / 2 - 2, -60, h / 2 + 34]).fill(0xffffff);
    this.visible = true;
    this.scale.set(0.6);
    void tween(this, 260, (p) => this.scale.set(0.6 + 0.4 * p), easeOutBack);
  }
  hide(): void {
    this.visible = false;
  }
  get message(): string {
    return this.visible ? this.text.text : '';
  }
}
