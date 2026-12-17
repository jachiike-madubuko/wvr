/** Collects cleanup functions and runs them once, newest first. */
export class Disposables {
  private entries: (() => void)[] = [];
  private disposed = false;

  /** Register a cleanup. Returns a function that runs just this cleanup early (once). */
  add(fn: () => void): () => void {
    if (this.disposed) {
      fn();
      return () => {};
    }
    let done = false;
    const entry = () => {
      if (done) return;
      done = true;
      fn();
    };
    this.entries.push(entry);
    return entry;
  }

  /** Runs every cleanup (newest first). A throwing cleanup never stops the rest; errors are returned. */
  disposeAll(): unknown[] {
    if (this.disposed) return [];
    this.disposed = true;
    const errors: unknown[] = [];
    for (const entry of this.entries.reverse()) {
      try {
        entry();
      } catch (e) {
        errors.push(e);
      }
    }
    this.entries = [];
    return errors;
  }
}
