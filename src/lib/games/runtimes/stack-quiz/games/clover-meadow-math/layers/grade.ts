// Grade layer: grades 2–3 (ages 7–9). Card: ../grade.md. Contract: _factory/layer-contract.md §Grade.
import type { GradeLayer, Kit } from '../../../engine/layers/types';

export default function g23(_kit: Kit): GradeLayer {
  return {
    id: 'g2-3',
    targetPx: 120,
    hitPadPx: 16,
    textPx: 32,
    maxWords: 8,
    readAloud: 'button',
    hintAfterMisses: 1,
    showAfterMisses: 2,
    tasksPerBlock: 6,
    concreteMax: 20,
    guessInput: 'dial',
  };
}
