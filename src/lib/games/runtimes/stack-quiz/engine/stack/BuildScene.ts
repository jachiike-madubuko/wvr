// Stage-01 sandbox: free building with the world's sites, no goals and no numbers in prompts.
// Stages 02/03 replace this with guess-verify tasks on the same collect-build mechanic.
import { Container, Ticker } from 'pixi.js';
import { stack, theme } from '../block/pack';
import { DESIGN_H, DESIGN_W } from '../core/constants';
import { go, Scene } from '../core/scene';
import { sfx } from '../core/sfx';
import { wait } from '../core/tween';
import { iconButton, label } from '../core/ui';
import type { Ticking } from '../layers/types';
import { CollectBuild } from '../mechanics/collectBuild';
import { exposeDebug } from './debug';
import { StackTitleScene } from './StackTitleScene';
import { PromptBar } from './ui';

export class BuildScene extends Scene {
  private backdrop!: Container & Ticking;
  private cb!: CollectBuild;
  private prompt!: PromptBar;
  private siteName!: ReturnType<typeof label>;
  private siteIndex = 0;
  private finishing = false;

  onEnter(): void {
    const w = stack.world;
    this.backdrop = w.drawBackdrop(DESIGN_W, DESIGN_H);
    this.cb = new CollectBuild(w, stack.grade, {
      onSiteFull: () => void this.siteFull(),
      onCleared: () => void this.siteFull(),
      onPoke: () => this.prompt.set(w.copy.poke ?? w.copy.sandboxPrompt),
    });
    this.prompt = new PromptBar();
    this.prompt.position.set(DESIGN_W / 2, 10);
    this.prompt.set(w.copy.sandboxPrompt);
    this.siteName = label('', 30, theme.colors.text, { stroke: { color: 0x000000, width: 5 } });
    this.siteName.anchor.set(0, 0.5);
    this.siteName.position.set(1045, stack.world.groundY + 62);
    const home = iconButton('⌂', () => go(new StackTitleScene()), 38);
    home.position.set(60, 60);
    home.accessibleTitle = 'Home';
    this.addChild(this.backdrop, this.cb, this.prompt, this.siteName, home);
    this.loadSite();
    exposeDebug('build', this, {
      state: () => ({ depot: this.cb.depotCount, site: this.cb.siteCount, slots: this.cb.site.spec.slots, siteId: this.cb.site.spec.id, prompt: stack.world.copy.sandboxPrompt, mode: this.cb.site.spec.mode ?? 'fill', rounds: this.siteIndex, load: this.cb.site.spec.sandboxLoad ?? this.cb.site.spec.slots }),
      sendOne: () => this.cb.sendOne(),
      itemPoints: () => this.cb.depotPoints(),
      sitePoint: () => this.cb.sitePoint(),
      home: () => go(new StackTitleScene()),
    });
  }

  private loadSite(): void {
    // Free play rotates the build sites that have a finish line: fill sites that can be filled, and dissolve sites with a sandbox load.
    const sites = stack.world.sites.filter((s) => (s.role ?? 'build') === 'build' && (s.mode === 'dissolve' ? !!s.sandboxLoad : !s.bundleSlots));
    const spec = sites[this.siteIndex % sites.length];
    this.siteName.text = spec.name;
    if (spec.mode === 'dissolve') {
      const load = spec.sandboxLoad ?? 8;
      // Free play has no crates, so the whole hold is single parts.
      this.cb.setup(spec, Math.min(12, load + 3), load, { mixed: false });
    } else this.cb.setup(spec, Math.min(12, spec.slots + 3), 0, { mixed: false });
    this.finishing = false;
    this.cb.lock(false);
  }

  private async siteFull(): Promise<void> {
    if (this.finishing) return;
    this.finishing = true;
    this.cb.lock(true);
    await wait(this, 350);
    if (this.destroyed) return;
    sfx.fanfare();
    const lines = stack.world.copy.celebrate;
    this.prompt.set(`${stack.world.copy.siteDone} ${lines[this.siteIndex % lines.length]}`);
    await Promise.all([this.cb.hero.celebrate(), this.cb.site.complete()]);
    await wait(this, 900);
    if (this.destroyed) return;
    this.siteIndex++;
    this.prompt.set(stack.world.copy.sandboxPrompt);
    this.loadSite();
  }

  onKey(key: string): boolean {
    if (key === ' ' || key === 'Enter') {
      void this.cb.sendOne();
      return true;
    }
    if (key === 'Backspace' || key === 'ArrowLeft') {
      void this.cb.takeOne();
      return true;
    }
    return false;
  }

  onInactive(): void {
    this.cb.cancelDrag();
  }

  update(t: Ticker): void {
    this.backdrop.tick?.(t.deltaMS);
    stack.world.tick?.(t.deltaMS);
    this.cb.update(t);
  }
}
