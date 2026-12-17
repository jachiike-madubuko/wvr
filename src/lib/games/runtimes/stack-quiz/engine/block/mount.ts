// Pixi compiles shaders/uniform sync code with new Function by default. This module swaps in
// a CSP-safe implementation so the block runs where `unsafe-eval` is forbidden (B-12).
import 'pixi.js/unsafe-eval';
import { Application, Ticker } from 'pixi.js';
import { bindApp, unbindApp } from '../core/app';
import { HostApi, setHost } from '../core/host';
import { dispatchInactive, dispatchKey, dispatchKeyUp, go, initScenes, resetScenes } from '../core/scene';
import { sfx } from '../core/sfx';
import { cancelSpeech } from '../core/speech';
import { clock } from '../core/tween';
import { memoryStorage, setStorage } from '../core/storage';
import { firstScene, playSceneFor } from '../scenes/play';
import { TaskScene } from '../stack/TaskScene';
import { Disposables } from './disposables';
import { clearPack, type GamePack, InvalidPackError, levels, mechanic, setPack, stack, theme, validatePack } from './pack';
import { BlockLifecycle, BlockStateError, type BlockState } from './lifecycle';

export interface BlockOptions extends HostApi {
  /** The game itself: theme + levels + learner config. Required. */
  pack: GamePack;
  /** Start straight in this level (skips the title). Default: title screen. */
  levelId?: string;
  /** Stack games: start straight in this block id (skips start/title/map). */
  blockId?: string;
  /** Move keyboard focus into the block when it is activated. Default true. */
  focusOnActivate?: boolean;
}

export interface BlockHandle {
  readonly state: BlockState;
  /** Resolves when the renderer is up. Safe to ignore; never rejects after destroy(). */
  readonly ready: Promise<void>;
  /** Start rendering and accept input. */
  activate(): void;
  /** Stop all work (frames, sound, speech) but keep state. */
  deactivate(): void;
  /** Remove everything. Idempotent. */
  destroy(): void;
}

/** Engine modules hold the live app, so only one block may be mounted at a time. */
let alive: BlockHandle | null = null;

const sizeOf = (el: HTMLElement) => ({
  w: Math.max(1, Math.round(el.clientWidth) || 1280),
  h: Math.max(1, Math.round(el.clientHeight) || 720),
});

export function mountBlock(container: HTMLElement, options: BlockOptions): BlockHandle {
  const problems = validatePack(options?.pack);
  if (problems.length) throw new InvalidPackError(problems);
  if (alive) throw new BlockStateError('another block is already mounted; destroy it first');

  const disposables = new Disposables();
  let pixi: Application | null = null;
  let wantActive = false;
  let destroyed = false;

  // Pixi also runs a global, auto-starting `Ticker.system` (texture GC scheduler, event ticker).
  // It keeps requesting frames for as long as a renderer exists, so an inactive block must park it too.
  const setRunning = (on: boolean) => {
    if (!pixi) return;
    // An inactive block must not react to the pointer either, even if it is still on screen.
    pixi.canvas.style.pointerEvents = on ? 'auto' : 'none';
    if (on) {
      Ticker.system.autoStart = true;
      Ticker.system.start();
      pixi.ticker.start();
    } else {
      dispatchInactive();
      pixi.ticker.stop();
      Ticker.system.autoStart = false;
      Ticker.system.stop();
      sfx.suspend();
      cancelSpeech();
    }
  };

  async function init(): Promise<void> {
    try {
      await document.fonts.load(`700 40px ${theme.fontFamily}`);
    } catch {
      /* offline: fallback fonts are fine */
    }
    if (destroyed) return;

    const a = new Application();
    const { w, h } = sizeOf(container);
    await a.init({
      width: w,
      height: h,
      background: theme.colors.bg,
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
      autoStart: false,
    });
    if (destroyed) {
      a.destroy({ removeView: true, releaseGlobalResources: true }, { children: true });
      return;
    }

    pixi = a;
    setStorage(options.storage ?? memoryStorage());
    setHost(options);
    container.appendChild(a.canvas);
    bindApp(a);
    initScenes();

    const ro = new ResizeObserver(() => {
      // A hidden (display: none) container reports 0x0. Keep the last size until it is visible again.
      if (!container.clientWidth || !container.clientHeight) return;
      const s = sizeOf(container);
      a.renderer.resize(s.w, s.h);
      if (!a.ticker.started) a.render();
    });
    ro.observe(container);

    // Registered oldest-first; disposed newest-first.
    disposables.add(() => {
      Ticker.system.autoStart = true;
      resetScenes();
      clock.scale = 1;
      clearPack();
      unbindApp();
      setHost({});
      pixi = null;
      sfx.dispose();
      cancelSpeech();
    });
    disposables.add(() => a.destroy({ removeView: true, releaseGlobalResources: true }, { children: true }));
    disposables.add(() => ro.disconnect());

    const startIdx = options.levelId ? levels.findIndex((l) => l.id === options.levelId) : -1;
    const directBlock =
      mechanic === 'stack' && options.blockId && stack?.standard
        ? stack.standard.blocks.find((b) => b.id === options.blockId)
        : undefined;
    go(directBlock ? new TaskScene(directBlock) : startIdx >= 0 ? playSceneFor(startIdx) : firstScene());
    a.render(); // a still frame, so an inactive block is not blank

    setRunning(wantActive);
  }

  let readyPromise: Promise<void> = Promise.resolve();

  const lifecycle = new BlockLifecycle({
    mount() {
      setPack(options.pack);
      // Keys belong to the block only while it is active AND focused: the listener sits on the
      // container, never on window, and ignores everything unless the block is active.
      const hadTabIndex = container.hasAttribute('tabindex');
      if (!hadTabIndex) container.tabIndex = 0;
      const onKey = (e: KeyboardEvent) => {
        if (lifecycle.state !== 'active') return;
        if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
        if (dispatchKey(e.key)) {
          e.preventDefault();
          e.stopPropagation();
        }
      };
      const onKeyUp = (e: KeyboardEvent) => {
        if (lifecycle.state !== 'active') return;
        if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
        if (dispatchKeyUp(e.key)) {
          e.preventDefault();
          e.stopPropagation();
        }
      };
      container.addEventListener('keydown', onKey);
      container.addEventListener('keyup', onKeyUp);
      disposables.add(() => {
        container.removeEventListener('keydown', onKey);
        container.removeEventListener('keyup', onKeyUp);
        if (!hadTabIndex) container.removeAttribute('tabindex');
      });
      readyPromise = init();
      readyPromise.catch(() => {
        // init failed: release the single-instance guard so the host can retry
        if (!destroyed) lifecycle.destroy();
      });
    },
    activate() {
      wantActive = true;
      setRunning(true);
      if (options.focusOnActivate !== false) container.focus({ preventScroll: true });
    },
    deactivate() {
      wantActive = false;
      setRunning(false);
    },
    destroy() {
      destroyed = true;
      alive = null;
      const errors = disposables.disposeAll();
      if (errors.length) throw errors[0];
    },
  });

  const handle: BlockHandle = {
    get state() {
      return lifecycle.state;
    },
    get ready() {
      return readyPromise;
    },
    activate: () => lifecycle.activate(),
    deactivate: () => lifecycle.deactivate(),
    destroy: () => lifecycle.destroy(),
  };

  alive = handle;
  lifecycle.mount();
  return handle;
}
