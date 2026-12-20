import { describe, expect, it } from "vitest";
import { BUILDER_PRESETS } from "@/domain/builder/presets";
import {
  CANONICAL_PACK_IDS,
  type BuilderDirective,
} from "@/domain/builder/types";
import {
  applyBuilderDirectivesToDeck,
  buildAllPackPreviews,
} from "@/domain/builder/weave";
import { adaptDeckForPack, buildMosaicDeck } from "@/lib/student-path/deck";

function makeDirective(overrides: Partial<BuilderDirective> = {}): BuilderDirective {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    presetId: "solar_eclipse",
    title: "Total Solar Eclipse",
    summary: "Eclipse framing",
    keyFacts: ["Moon blocks Sun at totality"],
    vocab: ["totality", "corona"],
    accentColor: "#a78bfa",
    startDate: "2026-12-14",
    endDate: "2026-12-18",
    status: "active",
    priority: 1,
    blendIntensity: "balanced",
    modalityTilt: "balanced",
    targetSubjects: ["math", "ela", "science", "art"],
    targetPackIds: [...CANONICAL_PACK_IDS],
    packOverrides: {},
    ...overrides,
  };
}

describe("Builder deterministic weaving engine", () => {
  it("covers all 4 flagship presets across all 6 canonical interest packs", () => {
    expect(BUILDER_PRESETS.map((p) => p.id)).toEqual([
      "black_history_month",
      "solar_eclipse",
      "alabama_heritage",
      "earth_week",
    ]);

    for (const preset of BUILDER_PRESETS) {
      for (const packId of CANONICAL_PACK_IDS) {
        const angle = preset.angles[packId];
        expect(angle.lensSubtitle.length).toBeGreaterThan(5);
        expect(angle.spotlightBlock.title.length).toBeGreaterThan(5);
        expect(angle.spotlightBlock.passage.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("preserves 11-tile count, videoSrc, and ELA choice[0].ok on balanced Space demo deck", () => {
    const base = buildMosaicDeck({ packId: "pack_space" });
    const dir = makeDirective({ presetId: "solar_eclipse", blendIntensity: "balanced" });
    const res = applyBuilderDirectivesToDeck({
      deck: base,
      lessonTitle: "Equal Parts & Halves",
      packId: "pack_space",
      directives: [dir],
    });

    expect(res.blocks).toHaveLength(11);
    expect(res.blocks[0]?.videoId).toBe("W_B2UZ_ZoxU");
    expect(res.blocks[0]?.title).toContain("Eclipse");
    expect(res.blocks[1]?.choices?.[0]?.ok).toBe(true);
    expect(res.blocks[1]?.standardCode).toBe("RF.2.3");

    const animalsAdapted = adaptDeckForPack(base, "pack_animals");
    const animalsRes = applyBuilderDirectivesToDeck({
      deck: animalsAdapted.blocks,
      lessonTitle: animalsAdapted.lessonTitle,
      packId: "pack_animals",
      directives: [dir],
    });
    const animalsMath = animalsRes.blocks.find((b) => b.id === "math");
    expect(animalsMath?.kind).toBe("game.math");
    expect(animalsMath?.instr).toContain("logs");
  });

  it("injects Spotlight block at index 5 without shifting 3D world stops (0..4)", () => {
    const base = buildMosaicDeck({ packId: "pack_space" });
    const dir = makeDirective({
      presetId: "alabama_heritage",
      title: "Alabama Heritage & Rocket City",
      blendIntensity: "spotlight",
      modalityTilt: "hands_on",
    });

    const res = applyBuilderDirectivesToDeck({
      deck: base,
      lessonTitle: "Equal Parts & Halves",
      packId: "pack_space",
      directives: [dir],
    });

    expect(res.blocks).toHaveLength(12);
    expect(res.blocks.slice(0, 5).map((b) => b.id)).toEqual([
      "hook",
      "ela",
      "art",
      "math",
      "science",
    ]);
    const spotlight = res.blocks[5]!;
    expect(spotlight.id).toMatch(/^builder_spotlight_/);
    expect(spotlight.steeredBy?.injected).toBe(true);
    expect(spotlight.steeredBy?.modalityLabel).toBe("Hands-On PBL");
    expect(spotlight.demo).toBe(true);
    expect(spotlight.h).toBe(168);
  });

  it("weaves custom free-text topics cleanly across all 6 packs", () => {
    const custom = makeDirective({
      presetId: null,
      title: "Birmingham Vulcan Festival",
      summary: "Celebrate local ironcraft and community history.",
      keyFacts: ["Vulcan statue overlooks Red Mountain"],
      vocab: ["foundry"],
      blendIntensity: "spotlight",
    });

    const baseSpace = buildMosaicDeck({ packId: "pack_space" });
    const previews = buildAllPackPreviews({
      directives: [custom],
      baseDeckForPack: (packId) => adaptDeckForPack(baseSpace, packId),
    });

    expect(previews).toHaveLength(6);
    for (const p of previews) {
      expect(p.hasSpotlight).toBe(true);
      expect(p.lensSubtitle).toContain("Birmingham Vulcan Festival");
      expect(p.blocks[0]?.title).toContain("Birmingham Vulcan Festival");
    }
  });

  it("respects per-pack disabled/intensity overrides and inline blockEdits", () => {
    const dir = makeDirective({
      presetId: "black_history_month",
      title: "Black History Month",
      blendIntensity: "balanced",
      packOverrides: {
        pack_cooking: { disabled: true },
        pack_space: {
          intensity: "spotlight",
          blockEdits: {
            hook: { title: "Custom Teacher Hook Title" },
          },
        },
      },
    });

    const base = buildMosaicDeck({ packId: "pack_space" });
    const spaceRes = applyBuilderDirectivesToDeck({
      deck: base,
      lessonTitle: "Lesson",
      packId: "pack_space",
      directives: [dir],
    });
    expect(spaceRes.blocks[0]?.title).toBe("Custom Teacher Hook Title");
    expect(spaceRes.blocks[0]?.steeredBy?.edited).toBe(true);
    expect(spaceRes.blocks).toHaveLength(12);

    const cookingRes = applyBuilderDirectivesToDeck({
      deck: base,
      lessonTitle: "Lesson",
      packId: "pack_cooking",
      directives: [dir],
    });
    expect(cookingRes.activeThemes).toHaveLength(0);
    expect(cookingRes.blocks).toHaveLength(11);
  });
});
