import type { GamePack } from "./engine/block/pack";
import { makeKit } from "./engine/layers/kit";
import { packFromStack } from "./engine/layers/pack";
import type { GameManifest, GradeLayer, Stack } from "./engine/layers/types";
import manifest from "./games/clover-meadow-math/game.json";
import grade from "./games/clover-meadow-math/layers/grade";
import standard from "./games/clover-meadow-math/layers/standard";
import world from "./games/clover-meadow-math/layers/world";

export const STACK_SLUG = manifest.slug;

export function loadCloverMeadowMath(): Stack {
  const m = manifest as unknown as GameManifest;
  const w = world(makeKit());
  const kit = makeKit(w.fontFamily);
  const g: GradeLayer = { ...grade(kit), ...(m.overrides?.learner ?? {}) };
  return {
    slug: m.slug,
    mode: "game",
    ids: m.layers,
    world: w,
    grade: g,
    standard: standard(kit),
  };
}

export const pack: GamePack = packFromStack(loadCloverMeadowMath());
