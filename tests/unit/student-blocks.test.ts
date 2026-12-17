import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { StudentSwitchModal } from "@/components/student-path/StudentSwitchModal";
import { isStruggleEvent, weaverConfig } from "@/domain/config/weaver-config";
import { B, byId, FACE } from "@/lib/blocks/library";
import { assertAllowedPayload } from "@/lib/events/allowlist";
import {
  spaceContinuationBlocks,
  spaceFlipBlocks,
  spacePins,
  wideHook,
} from "@/lib/lesson/space-pins";
import { hashStudentToken } from "@/lib/security/path-tokens";
import {
  adaptDeckForPack,
  buildMosaicDeck,
  buildSessionPayload,
  isBlockUnlocked,
  isCorrectRiddle,
  nextAttemptState,
  resolveInitialStudent,
} from "@/lib/student-path/deck";
import {
  MOSAIC_GAP,
  MOSAIC_MAX_HEIGHT,
  MOSAIC_MIN_HEIGHT,
  MOSAIC_ROW_UNIT,
  mosaicRowSpan,
  mosaicTileHeight,
} from "@/lib/student-path/mosaic-layout";

test("block library defines 4 roles and 21 sub-types across 6 types", () => {
  expect(Object.keys(FACE)).toEqual(["start", "try", "check", "next"]);
  expect(B).toHaveLength(22);
  expect(byId("image.fill").sub).toBe("Paint bucket");
  expect(new Set(B.map((b) => b.type))).toEqual(
    new Set(["text", "image", "video", "audio", "pbl", "game"]),
  );
  expect(byId("video.story").role).toBe("start");
  expect(() => byId("does.not.exist")).toThrow();
});

test("spacePins and spaceFlipBlocks define the 5 demo blocks in sketch order", () => {
  const pins = spacePins();
  expect(pins.map((p) => p.title)).toEqual([
    "Space video",
    "ELA",
    "Art",
    "Math",
    "The Floating Riddle",
  ]);
  expect(pins[0]?.videoId).toBe("W_B2UZ_ZoxU");

  const flipBlocks = spaceFlipBlocks();
  expect(flipBlocks).toHaveLength(5);
  expect(flipBlocks[0]?.role).toBe("start");
  expect(wideHook(flipBlocks[0]!)).toBe(true);
  expect(flipBlocks.slice(1).some((b) => wideHook(b))).toBe(false);
  expect(flipBlocks[1]?.choices?.map((c) => c.text)).toEqual([
    "blue",
    "planet",
    "window",
  ]);
  expect(flipBlocks[2]?.kind).toBe("image.fill");
  expect(flipBlocks[2]?.standardCode).toBe("2.G.A.3");
  expect(flipBlocks[3]?.kind).toBe("game.math");
  expect(flipBlocks[3]?.standardCode).toBe("2.OA.A.1");
  expect(flipBlocks[3]?.gameSlug).toBe("station-luna-math");
  expect(flipBlocks.some((b) => b.kind === "placeholder")).toBe(false);
  expect(flipBlocks[4]?.kind).toBe("riddle");
  expect(flipBlocks[4]?.role).toBe("try");
});

test("adaptDeckForPack adapts titles, prompts, and riddles while keeping locked standards identical", () => {
  const base = buildMosaicDeck({ packId: "pack_space" });
  const space = adaptDeckForPack(base, "pack_space");
  const animals = adaptDeckForPack(base, "pack_animals");

  expect(space.lessonTitle).toBe("Sunny and her sister on Station Luna");
  expect(animals.lessonTitle).toBe("Clover Meadow Trail");
  expect(space.blocks.slice(0, 5).map((b) => b.standardCode)).toEqual([
    "RL.2.1",
    "RF.2.3",
    "2.G.A.3",
    "2.OA.A.1",
    "2-PS1-1",
  ]);
  expect(animals.blocks.slice(0, 5).map((b) => b.standardCode)).toEqual(
    space.blocks.slice(0, 5).map((b) => b.standardCode),
  );
  expect(animals.blocks[0]?.storyFrames?.length).toBeGreaterThan(0);
  expect(animals.blocks[0]?.videoSrc).toBeUndefined();
  expect(animals.blocks[3]?.title).not.toBe(space.blocks[3]?.title);
  expect(space.blocks[3]?.gameSlug).toBe("station-luna-math");
  expect(animals.blocks[3]?.gameSlug).toBe("clover-meadow-math");
  expect(animals.blocks[4]?.riddle?.answer).toBe("dew");
});

test("buildMosaicDeck connects 5 demo blocks with continuous lesson list and sequential locks", () => {
  const cont = spaceContinuationBlocks();
  expect(cont).toHaveLength(6);

  const deck = buildMosaicDeck({
    title: "Equal Parts & Halves",
    packId: "pack_space",
  });

  expect(deck).toHaveLength(11);
  expect(deck[0]?.span).toBe(2);
  expect(deck.slice(1).every((b) => b.span === 1)).toBe(true);
  expect(deck[5]?.id).toBe("cont_make_ten");

  // Demo tiles (#1..#5) + first continuation tile (#6) start unlocked; #7+ unlock sequentially
  for (let i = 0; i <= 5; i++) {
    expect(isBlockUnlocked(i, [], deck)).toBe(true);
  }
  expect(isBlockUnlocked(6, [], deck)).toBe(false);
  expect(isBlockUnlocked(6, ["cont_make_ten"], deck)).toBe(true);
  expect(isBlockUnlocked(7, ["cont_make_ten"], deck)).toBe(false);
});

test("buildSessionPayload sanitizes completedBlockIds and blockMs and matches seeded demo token hash", () => {
  expect(hashStudentToken("demo-space-lesson")).toBe(
    "a8c358ef1c79e171137cd5f0ca358426bfc270b6e860a13957c2824cce4f33e2",
  );

  const payload = buildSessionPayload({
    completedBlockIds: ["hook", "  art  ", ""],
    blockMs: { hook: 12000, bad: -50 },
    blockEvents: [
      {
        blockId: "ela",
        subject: "ela",
        attempts: 2,
        durationSec: 45,
        errorLog: [],
      },
    ],
  });

  expect(payload.completedBlockIds).toEqual(["hook", "art"]);
  expect(payload.blockMs).toEqual({ hook: 12000 });
  expect(payload.blockEvents).toHaveLength(1);
});

test("nextAttemptState counts attempts and wrong answers across block kinds, and buildSessionPayload preserves attempts > 1", () => {
  let state = { attempts: 0, wrongChoices: [] as string[] };
  state = nextAttemptState(state, "planet", false);
  state = nextAttemptState(state, "window", false);
  state = nextAttemptState(state, "blue", true);
  expect(state.attempts).toBe(3);
  expect(state.wrongChoices).toEqual(["planet", "window"]);

  // Brain game mismatch records attempt with null answer
  let brain = { attempts: 0, wrongChoices: [] as string[] };
  brain = nextAttemptState(brain, null, false);
  brain = nextAttemptState(brain, null, true);
  expect(brain).toEqual({ attempts: 2, wrongChoices: [] });

  expect(isCorrectRiddle("A window!", "window")).toBe(true);
  expect(isCorrectRiddle("door", "window")).toBe(false);

  // Non-text.question block kinds preserve attempts > 1 through payload sanitizer
  const payload = buildSessionPayload({
    completedBlockIds: ["science", "cont_make_ten", "cont_fuel_match"],
    blockMs: { science: 30_000, cont_make_ten: 45_000, cont_fuel_match: 50_000 },
    blockEvents: [
      { blockId: "science", subject: "science", attempts: 4, durationSec: 30, errorLog: ["door", "mirror"] },
      { blockId: "cont_make_ten", subject: "math", attempts: 3, durationSec: 45, errorLog: ["20", "30"] },
      { blockId: "cont_fuel_match", subject: "math", attempts: 5, durationSec: 50, errorLog: [] },
    ],
  });
  expect(payload.blockEvents.map((e) => e.attempts)).toEqual([4, 3, 5]);
  expect(isStruggleEvent({ status: "completed", attempts: weaverConfig.alerts.highAttempts, durationSec: 30 })).toBe(true);
  expect(isStruggleEvent({ status: "completed", attempts: 1, durationSec: 30 })).toBe(false);
});

test("assertAllowedPayload permits allowlisted event keys and rejects extra or PII keys", () => {
  expect(() =>
    assertAllowedPayload("student.block_submitted", {
      studentId: "11111111-1111-4111-8111-111111111111",
      blockId: "math",
      attempts: 3,
      durationSec: 120,
    }),
  ).not.toThrow();

  expect(() =>
    assertAllowedPayload("student.block_submitted", {
      studentId: "11111111-1111-4111-8111-111111111111",
      blockId: "math",
      attempts: 3,
      durationSec: 120,
      firstName: "Maya",
    }),
  ).toThrow("EVENT_KEY_NOT_ALLOWED:student.block_submitted.firstName");
});

test("resolveInitialStudent matches valid roster ID and fails closed for unknown or omitted IDs", () => {
  const roster = [
    { id: "11111111-1111-4111-8111-111111111111", firstName: "Maya" },
    { id: "22222222-2222-4222-8222-222222222222", firstName: "Leo" },
  ];

  expect(resolveInitialStudent(roster, "11111111-1111-4111-8111-111111111111")).toEqual(
    roster[0],
  );
  expect(resolveInitialStudent(roster, "  22222222-2222-4222-8222-222222222222  ")).toEqual(
    roster[1],
  );
  expect(resolveInitialStudent(roster, "99999999-9999-4999-8999-999999999999")).toBeNull();
  expect(resolveInitialStudent(roster, undefined)).toBeNull();
  expect(resolveInitialStudent(roster, null)).toBeNull();
  expect(resolveInitialStudent(roster, "   ")).toBeNull();
});

test("StudentSwitchModal renders accessible dialog with all roster names and marks active student", () => {
  const roster = [
    { id: "11111111-1111-4111-8111-111111111111", firstName: "Maya" },
    { id: "22222222-2222-4222-8222-222222222222", firstName: "Leo" },
    { id: "33333333-3333-4333-8333-333333333333", firstName: "Cosmo" },
  ];

  const html = renderToStaticMarkup(
    createElement(StudentSwitchModal, {
      open: true,
      roster,
      currentStudentId: roster[1]!.id,
      collectiblesByStudent: {},
      onSelect: () => {},
      onClose: () => {},
    }),
  );

  expect(html).toContain('role="dialog"');
  expect(html).toContain('aria-modal="true"');
  expect(html).toContain('data-testid="student-switch-modal"');
  expect(html).toContain('data-testid="student-switch-close"');
  expect(html).toContain('data-testid="student-switch-backdrop"');

  for (const item of roster) {
    expect(html).toContain(`data-switch-student-pick="${item.firstName}"`);
    expect(html).toContain(`<span>${item.firstName}</span>`);
  }

  expect(html.match(/aria-current="true"/g)).toHaveLength(1);
  expect(html).toMatch(
    /data-switch-student-pick="Leo"[^>]*aria-current="true"/,
  );

  const closedHtml = renderToStaticMarkup(
    createElement(StudentSwitchModal, {
      open: false,
      roster,
      currentStudentId: roster[1]!.id,
      collectiblesByStudent: {},
      onSelect: () => {},
      onClose: () => {},
    }),
  );
  expect(closedHtml).toBe("");
});

test("mosaicTileHeight and mosaicRowSpan produce deterministic varied row-aligned heights across Space blocks and seeds", () => {
  expect(MOSAIC_ROW_UNIT).toBe(4);
  expect(MOSAIC_GAP).toBe(16);
  expect(MOSAIC_MIN_HEIGHT).toBe(136);
  expect(MOSAIC_MAX_HEIGHT).toBe(236);

  const deck = buildMosaicDeck({ packId: "pack_space" });
  expect(deck).toHaveLength(11);

  const seeds: Array<string | undefined> = [
    undefined,
    "maya",
    "cosmo",
    "leo",
    "11111111-1111-4111-8111-111111111111",
    "22222222-2222-4222-8222-222222222222",
    "33333333-3333-4333-8333-333333333333",
  ];

  for (const seed of seeds) {
    const heights = deck.map((block) => mosaicTileHeight(block.id, seed));
    const repeatHeights = deck.map((block) => mosaicTileHeight(block.id, seed));
    expect(heights).toEqual(repeatHeights);

    for (const h of heights) {
      expect(h).toBeGreaterThanOrEqual(MOSAIC_MIN_HEIGHT);
      expect(h).toBeLessThanOrEqual(MOSAIC_MAX_HEIGHT);
      expect(h % MOSAIC_ROW_UNIT).toBe(0);
      expect(mosaicRowSpan(h)).toBe((h + 16) / 4);
    }

    expect(new Set(heights).size).toBeGreaterThanOrEqual(4);
  }
});
