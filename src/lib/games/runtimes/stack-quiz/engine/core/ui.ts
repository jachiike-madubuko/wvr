import { Container, Graphics, Rectangle, Text, type TextStyleOptions } from 'pixi.js';
import { theme } from '../block/pack';
import { sfx } from './sfx';

export function label(text: string, size: number, fill: number | string = 0xffffff, extra: Partial<TextStyleOptions> = {}): Text {
  const t = new Text({
    text,
    style: {
      fontFamily: `${theme.fontFamily}, 'Trebuchet MS', system-ui, sans-serif`,
      fontSize: size,
      fontWeight: '700',
      fill,
      align: 'center',
      ...extra,
    },
  });
  t.anchor.set(0.5);
  return t;
}

export function panel(w: number, h: number, radius = 36): Graphics {
  return new Graphics()
    .roundRect(-w / 2, -h / 2, w, h, radius)
    .fill({ color: theme.colors.panel, alpha: 0.88 })
    .stroke({ width: 4, color: theme.colors.panelBorder, alpha: 0.9 });
}

export class Button extends Container {
  private readonly caption: Text;
  constructor(text: string, w: number, h: number, onTap: () => void, color = theme.colors.button, fontSize = 40) {
    super();
    const shadow = new Graphics().roundRect(-w / 2, -h / 2 + 8, w, h, h / 3).fill({ color: 0x000000, alpha: 0.35 });
    const body = new Graphics().roundRect(-w / 2, -h / 2, w, h, h / 3).fill(color).stroke({ width: 4, color: 0xffffff, alpha: 0.6 });
    this.caption = label(text, fontSize, 0xffffff, { stroke: { color: 0x000000, width: 5 } });
    this.addChild(shadow, body, this.caption);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.hitArea = new Rectangle(-w / 2, -h / 2, w, h);
    this.accessible = true;
    this.accessibleTitle = text;
    this.on('pointerover', () => this.scale.set(1.05));
    this.on('pointerout', () => this.scale.set(1));
    this.on('pointerdown', () => this.scale.set(0.95));
    this.on('pointerup', () => this.scale.set(1.05));
    this.on('pointertap', () => {
      sfx.tap();
      onTap();
    });
  }
  setLabel(text: string): void {
    this.caption.text = text;
    this.accessibleTitle = text;
  }
}

/** Round icon button (glyph is a short text like "🔊"). */
export function iconButton(glyph: string, onTap: () => void, r = 48): Container {
  const c = new Container();
  c.addChild(
    new Graphics().circle(0, 0, r).fill({ color: theme.colors.panel, alpha: 0.9 }).stroke({ width: 4, color: theme.colors.panelBorder }),
    label(glyph, r * 0.95),
  );
  c.eventMode = 'static';
  c.cursor = 'pointer';
  c.hitArea = { contains: (x: number, y: number) => x * x + y * y <= r * r };
  c.accessible = true;
  c.accessibleTitle = glyph;
  c.on('pointertap', onTap);
  return c;
}

export function starShape(r: number, on: boolean): Graphics {
  return new Graphics()
    .star(0, 0, 5, r, r * 0.5)
    .fill(on ? 0xffd23f : 0x2a3350)
    .stroke({ width: 4, color: on ? 0xfff2a8 : 0x4a5578 });
}
