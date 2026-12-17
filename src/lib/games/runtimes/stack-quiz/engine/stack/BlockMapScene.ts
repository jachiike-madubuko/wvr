// The standard's blocks as a map: open blocks can be played, later ones unlock as earlier ones finish.
import { Container, Graphics, Rectangle, Ticker } from 'pixi.js';
import { stack, theme } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { go, Scene } from '../core/scene';
import { sfx } from '../core/sfx';
import { iconButton, label, starShape } from '../core/ui';
import type { Block, Ticking } from '../layers/types';
import { type BlockStatus, loadProgress, statusOf } from '../progress/store';
import { exposeDebug } from './debug';
import { StackTitleScene } from './StackTitleScene';
import { student, TaskScene } from './TaskScene';

const CARD_W = 340;
const CARD_H = 200;

export class BlockMapScene extends Scene {
  private backdrop!: Container & Ticking;

  onEnter(): void {
    const std = stack.standard!;
    const p = loadProgress(stack.slug, student());
    this.backdrop = stack.world.drawBackdrop(DESIGN_W, DESIGN_H);
    const title = label('Missions', 64, 0xffffff, { stroke: { color: theme.colors.panelBorder, width: 8 } });
    title.position.set(DESIGN_W / 2, 70);
    const home = iconButton('⌂', () => go(new StackTitleScene()), 38);
    home.position.set(60, 62);
    home.accessibleTitle = 'Home';
    this.addChild(this.backdrop, title, home);

    const statuses: Record<string, BlockStatus> = {};
    std.blocks.forEach((b, i) => {
      const s = statusOf(b, p);
      statuses[b.id] = s;
      const card = this.card(b, i + 1, s);
      card.position.set(DESIGN_W / 2 + ((i % 3) - 1) * (CARD_W + 30), 230 + Math.floor(i / 3) * (CARD_H + 30));
      this.addChild(card);
    });
    exposeDebug('map', this, { statuses: () => statuses, open: (id: string) => this.open(std.blocks.find((b) => b.id === id)!, statuses[id]), home: () => go(new StackTitleScene()) });
  }

  private card(b: Block, n: number, s: BlockStatus): Container {
    const c = new Container();
    const locked = s === 'locked';
    const fill = locked ? 0x2a2f45 : s === 'mastered' ? 0x1f6b52 : theme.colors.panel;
    c.addChild(new Graphics().roundRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 28).fill(fill).stroke({ width: 4, color: locked ? 0x4a5070 : theme.colors.panelBorder }));
    const num = label(String(n), 44, locked ? 0x6b7090 : theme.colors.accent2);
    num.position.set(-CARD_W / 2 + 46, -CARD_H / 2 + 46);
    const name = label(b.title, 38, locked ? 0x8088a8 : 0xffffff, { wordWrap: true, wordWrapWidth: CARD_W - 40 });
    name.y = 8;
    c.addChild(num, name);
    if (locked) c.addChild(lockIcon());
    else if (s === 'mastered') c.addChild(Object.assign(starShape(26, true), { x: CARD_W / 2 - 46, y: -CARD_H / 2 + 46 }));
    else if (s === 'done') c.addChild(Object.assign(new Graphics().circle(0, 0, 22).fill(theme.colors.good), { x: CARD_W / 2 - 46, y: -CARD_H / 2 + 46 }));
    const state = label(locked ? 'Locked' : s === 'open' ? 'Play' : 'Play again', 26, locked ? 0x6b7090 : theme.colors.accent);
    state.y = CARD_H / 2 - 32;
    c.addChild(state);
    c.eventMode = locked ? 'none' : 'static';
    c.cursor = 'pointer';
    c.hitArea = new Rectangle(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H);
    c.accessible = true;
    c.accessibleTitle = `${b.title}, ${locked ? 'locked' : s}`;
    c.on('pointertap', () => this.open(b, s));
    return c;
  }

  private open(b: Block, s: BlockStatus): void {
    if (s === 'locked') return;
    sfx.tap();
    go(new TaskScene(b));
  }

  onKey(key: string): boolean {
    const i = Number(key) - 1;
    const std = stack.standard!;
    if (!Number.isInteger(i) || i < 0 || i >= std.blocks.length) return false;
    const b = std.blocks[i];
    this.open(b, statusOf(b, loadProgress(stack.slug, student())));
    return true;
  }

  update(t: Ticker): void {
    this.backdrop.tick?.(t.deltaMS);
  }
}

function lockIcon(): Graphics {
  const g = new Graphics();
  g.x = CARD_W / 2 - 46;
  g.y = -CARD_H / 2 + 46;
  g.roundRect(-16, -2, 32, 26, 6).fill(0x6b7090);
  g.arc(0, -2, 11, Math.PI, 0).stroke({ width: 6, color: 0x6b7090 });
  return g;
}
