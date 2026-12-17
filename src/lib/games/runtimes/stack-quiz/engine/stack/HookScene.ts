import { Container } from 'pixi.js';
import { stack } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { go, Scene } from '../core/scene';
import { cancelSpeech } from '../core/speech';
import { Button } from '../core/ui';
import { exposeDebug } from './debug';
import { StackTitleScene } from './StackTitleScene';
import { CaptionBar, say } from './ui';

/** Plays the world's hook (≤45 s). Skippable at any time; the world checks ctx.alive() after awaits. */
export class HookScene extends Scene {
  private stage = new Container();
  private done = false;

  onEnter(): void {
    const captions = new CaptionBar();
    captions.position.set(DESIGN_W / 2, DESIGN_H - 70);
    const skip = new Button('Skip ▶▶', 200, 70, () => this.finish(), 0x445069, 30);
    skip.position.set(DESIGN_W - 130, 60);
    this.addChild(this.stage, captions, skip);
    const log: { t: number; text: string }[] = [];
    const t0 = performance.now();
    exposeDebug('hook', this, { captions: log, skip: () => this.finish() });

    const ctx = {
      stage: this.stage,
      w: DESIGN_W,
      h: DESIGN_H,
      caption: (text: string) => {
        if (!this.alive()) return;
        log.push({ t: performance.now() - t0, text });
        captions.show(text);
        say(text);
      },
      alive: () => this.alive(),
    };
    stack.world
      .playHook(ctx)
      .catch((e) => console.warn('hook failed', e))
      .then(() => this.finish());
  }

  private alive(): boolean {
    return !this.done && !this.destroyed && !this.stage.destroyed;
  }

  private finish(): void {
    if (this.done) return;
    this.done = true;
    cancelSpeech();
    this.stage.destroy({ children: true });
    go(new StackTitleScene());
  }

  onKey(key: string): boolean {
    if (key !== 'Enter' && key !== ' ') return false;
    this.finish();
    return true;
  }

  onInactive(): void {
    cancelSpeech();
  }
}
