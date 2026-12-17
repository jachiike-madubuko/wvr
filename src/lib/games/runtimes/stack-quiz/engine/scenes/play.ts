import { mechanic } from '../block/pack';
import type { Scene } from '../core/scene';
import { StartScene } from '../stack/StartScene';
import { NumberLineScene } from './NumberLineScene';
import { PlayScene } from './PlayScene';
import { TitleScene } from './TitleScene';

/** The scene that plays level `index`, chosen by the pack's mechanic. */
export function playSceneFor(index: number): Scene {
  if (mechanic === 'stack') return new StartScene();
  return mechanic === 'number-line' ? new NumberLineScene(index) : new PlayScene(index);
}

/** The first scene a freshly mounted block shows. */
export function firstScene(): Scene {
  return mechanic === 'stack' ? new StartScene() : new TitleScene();
}
