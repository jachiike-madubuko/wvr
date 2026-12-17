import { expect, test } from "vitest";
import { validatePack } from "@/lib/games/runtimes/stack-quiz/engine/block/pack";
import {
  loadBeaverDamMath,
  pack as beaverPack,
} from "@/lib/games/runtimes/stack-quiz/pack-beaver-dam-math";
import {
  loadStationLunaMath,
  pack as lunaPack,
} from "@/lib/games/runtimes/stack-quiz/pack-station-luna-math";

test("station-luna-math and beaver-dam-math packs validate and share CCSS 2.OA.A.1 + g2-3 with crane-move & speech off", () => {
  expect(validatePack(lunaPack)).toEqual([]);
  expect(validatePack(beaverPack)).toEqual([]);

  const luna = loadStationLunaMath();
  const beaver = loadBeaverDamMath();

  expect(luna.world.id).toBe("station-luna");
  expect(beaver.world.id).toBe("beaver-dam");
  expect(luna.defaultMechanic).toBe("crane-move");
  expect(beaver.defaultMechanic).toBe("crane-move");
  expect(luna.grade.id).toBe("g2-3");
  expect(beaver.grade.id).toBe("g2-3");
  expect(luna.grade.readAloud).toBe("off");
  expect(beaver.grade.readAloud).toBe("off");
  expect(luna.standard?.id).toBe("ccss-2.OA.A.1");
  expect(beaver.standard?.id).toBe("ccss-2.OA.A.1");
  expect(luna.standard?.blocks.map((b) => b.id)).toEqual([
    "b1-bring",
    "b2-take",
    "b3-missing",
    "b4-compare",
    "b5-big",
    "b6-two-step",
  ]);
  expect(beaver.standard?.blocks.map((b) => b.id)).toEqual(
    luna.standard?.blocks.map((b) => b.id),
  );
});
