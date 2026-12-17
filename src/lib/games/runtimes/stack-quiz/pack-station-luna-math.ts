import type { GamePack } from "./engine/block/pack";
import { makeKit } from "./engine/layers/kit";
import { packFromStack } from "./engine/layers/pack";
import type { GameManifest, GradeLayer, Stack } from "./engine/layers/types";
import manifest from "./games/station-luna-math/game.json";
import grade from "./games/station-luna-math/layers/grade";
import standard from "./games/station-luna-math/layers/standard";
import world from "./games/station-luna-math/layers/world";

export const STACK_SLUG = manifest.slug;

export function loadStationLunaMath(): Stack {
  const m = manifest as unknown as GameManifest;
  const w = world(makeKit());
  const kit = makeKit(w.fontFamily);
  const g: GradeLayer = { ...grade(kit), ...(m.overrides?.learner ?? {}) };
  return {
    slug: m.slug,
    mode: "game",
    defaultMechanic: m.overrides?.mechanic,
    ids: m.layers,
    world: w,
    grade: g,
    standard: standard(kit),
  };
}

export const pack: GamePack = packFromStack(loadStationLunaMath());
