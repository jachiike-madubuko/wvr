import type { ProgressEvent } from '../progress/events';
import type { KeyValueStorage } from './storage';

export interface BlockResult {
  levelId: string;
  stars: number;
  /** Problems the player missed at least once */
  missedProblems: number;
}

/** What the lesson (the host) provides to a game block. */
export interface HostApi {
  /** Called once when a mission finishes */
  onComplete?(result: BlockResult): void;
  /** Where stars and the mute flag persist. Default: in memory only. */
  storage?: KeyValueStorage;
  /** Every guess, build, answer, unlock, and mastery (see _factory/teacher-view.md). The host stores them. */
  onProgress?(event: ProgressEvent): void;
  /** Who is playing, as the host knows them. Default "student". */
  student?: string;
  /** Expose the live scene on `window.__play` for automated tests. Never set in production. */
  debug?: boolean;
}

export let host: HostApi = {};

export function setHost(h: HostApi): void {
  host = h;
}
