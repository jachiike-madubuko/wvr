import { expect, test } from "vitest";
import { validatePack } from "@/lib/games/runtimes/stack-quiz/engine/block/pack";
import {
  loadCloverMeadowMath,
  pack as cloverPack,
} from "@/lib/games/runtimes/stack-quiz/pack-clover-meadow-math";
import {
  loadStationLunaMath,
  pack as lunaPack,
} from "@/lib/games/runtimes/stack-quiz/pack-station-luna-math";

test("station-luna-math and clover-meadow-math packs validate and share CCSS 2.OA.A.1 + g2-3 with speech off", () => {
  expect(validatePack(lunaPack)).toEqual([]);
  expect(validatePack(cloverPack)).toEqual([]);

  const luna = loadStationLunaMath();
  const clover = loadCloverMeadowMath();

  expect(luna.world.id).toBe("station-luna");
  expect(clover.world.id).toBe("clover-meadow");
  expect(luna.grade.id).toBe("g2-3");
  expect(clover.grade.id).toBe("g2-3");
  expect(luna.grade.readAloud).toBe("off");
  expect(clover.grade.readAloud).toBe("off");
  expect(luna.standard?.id).toBe("ccss-2.OA.A.1");
  expect(clover.standard?.id).toBe("ccss-2.OA.A.1");
  expect(luna.standard?.blocks.map((b) => b.id)).toEqual([
    "b1-bring",
    "b2-take",
    "b3-missing",
    "b4-compare",
    "b5-big",
    "b6-two-step",
  ]);
  expect(clover.standard?.blocks.map((b) => b.id)).toEqual(
    luna.standard?.blocks.map((b) => b.id),
  );
});
