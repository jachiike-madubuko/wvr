export type BlockState = 'created' | 'inactive' | 'active' | 'destroyed';

export class BlockStateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BlockStateError';
  }
}

export interface LifecycleHooks {
  mount(): void;
  activate(): void;
  deactivate(): void;
  destroy(): void;
}

/**
 * State machine for a lesson block: created -> inactive <-> active -> destroyed.
 * A block does work only while `active`; `inactive` means mounted but silent.
 */
export class BlockLifecycle {
  private current: BlockState = 'created';

  constructor(private readonly hooks: LifecycleHooks) {}

  get state(): BlockState {
    return this.current;
  }

  mount(): void {
    if (this.current !== 'created') throw new BlockStateError(`cannot mount from ${this.current}`);
    this.hooks.mount();
    this.current = 'inactive';
  }

  activate(): void {
    if (this.current === 'active') return;
    if (this.current !== 'inactive') throw new BlockStateError(`cannot activate from ${this.current}`);
    this.hooks.activate();
    this.current = 'active';
  }

  deactivate(): void {
    if (this.current === 'inactive') return;
    if (this.current !== 'active') throw new BlockStateError(`cannot deactivate from ${this.current}`);
    this.current = 'inactive';
    this.hooks.deactivate();
  }

  /** Always ends destroyed. If a hook threw, the first error is rethrown after teardown. */
  destroy(): void {
    if (this.current === 'destroyed') return;
    const wasActive = this.current === 'active';
    const wasCreated = this.current === 'created';
    this.current = 'destroyed';
    let failure: { error: unknown } | null = null;
    if (wasActive) {
      try {
        this.hooks.deactivate();
      } catch (error) {
        failure = { error };
      }
    }
    if (!wasCreated) {
      try {
        this.hooks.destroy();
      } catch (error) {
        failure ??= { error };
      }
    }
    if (failure) throw failure.error;
  }
}
