import type { GamePack } from '../block/pack';
import { themeFromWorld } from './theme';
import type { Stack } from './types';

/** Wrap a loaded stack as a mountable pack. `levels` is a single entry the stack scenes ignore. */
export function packFromStack(stack: Stack): GamePack {
  return {
    theme: themeFromWorld(stack.world),
    levels: [{ id: stack.slug, name: stack.world.copy.title, blurb: '', goalCount: 1, problem: () => ({ prompt: '', speech: '', answer: '', choices: [] }) }],
    learner: { orbRadius: stack.grade.targetPx / 2, hintAfterMisses: stack.grade.hintAfterMisses, glowAfterMisses: stack.grade.showAfterMisses, autoSpeak: stack.grade.readAloud === 'auto', goalCount: stack.grade.tasksPerBlock },
    mechanic: 'stack',
    stack,
  };
}
