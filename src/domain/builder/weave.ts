import { byId } from "@/lib/blocks/library";
import type { MosaicBlock } from "@/lib/student-path/deck";
import type { PackId } from "@/lib/switch-requests/model";
import { getBuilderPreset } from "./presets";
import {
  CANONICAL_PACK_IDS,
  MAX_ACTIVE_BUILDER_DIRECTIVES,
  type BlendIntensity,
  type BuilderDirective,
  type BuilderSubject,
  type ModalityTilt,
  type PackPreviewSummary,
  type PackThemeAngle,
  type SteeredMosaicBlock,
} from "./types";

const PACK_VOICE: Record<PackId, { setting: string; noun: string }> = {
  pack_space: { setting: "Station Luna", noun: "mission" },
  pack_cooking: { setting: "the teaching kitchen", noun: "recipe" },
  pack_video_games: { setting: "the game lab", noun: "quest" },
  pack_music: { setting: "the recording studio", noun: "groove" },
  pack_fashion: { setting: "the design atelier", noun: "pattern" },
  pack_animals: { setting: "the wildlife sanctuary", noun: "field study" },
};

export function resolveEffectiveIntensity(
  directive: BuilderDirective,
  packId: PackId,
): BlendIntensity | null {
  if (!directive.targetPackIds.includes(packId)) return null;
  const ov = directive.packOverrides?.[packId];
  if (ov?.disabled) return null;
  return ov?.intensity ?? directive.blendIntensity;
}

export function composeCustomPackAngle(
  directive: Pick<BuilderDirective, "title" | "summary" | "keyFacts" | "vocab">,
  packId: PackId,
): PackThemeAngle {
  const voice = PACK_VOICE[packId] ?? PACK_VOICE.pack_space;
  const title = directive.title.trim() || "Classroom Theme";
  const fact = directive.keyFacts[0]?.trim() || directive.summary.trim() || title;
  const vocab = directive.vocab[0]?.trim() || "pattern";

  return {
    lensSubtitle: `${title} in ${voice.setting}`,
    spotlightBlock: {
      title: `Spotlight: ${title}`,
      instr: `Connect "${title}" to ${voice.setting} using "${fact}" and key word "${vocab}".`,
      passage: [
        directive.summary.trim() ||
          `Today's ${voice.noun} brings ${title} directly into ${voice.setting}.`,
        `Key idea: ${fact}. Vocabulary focus: ${vocab}.`,
      ],
      cta: `Complete ${title} spotlight`,
    },
    stops: {
      hook: {
        title: `${title}: ${voice.setting} Launch`,
        instr: `Launch today's ${voice.noun} by connecting ${title} to ${voice.setting}.`,
      },
      ela: {
        title: `${title} Key Word Check`,
        instr: `Spot the key detail ("${vocab}") in this ${voice.setting} passage.`,
      },
      art: {
        title: `${title} Equal Halves`,
        instr: `Partition the ${voice.setting} visual for ${title} into 2 equal halves.`,
      },
      math: {
        title: `${title} ${voice.noun[0]!.toUpperCase()}${voice.noun.slice(1)} Count`,
        instr: `Solve the ${voice.noun} problem inspired by ${title}.`,
      },
      science: {
        title: `${title} Evidence Clue`,
        instr: `Use observable clues from "${fact}" to solve the prompt.`,
      },
    },
  };
}

export function getPackAngleForDirective(
  directive: BuilderDirective,
  packId: PackId,
): PackThemeAngle {
  const preset = getBuilderPreset(directive.presetId);
  if (preset) {
    return preset.angles[packId];
  }
  return composeCustomPackAngle(directive, packId);
}

export function applyModalityTilt(
  instr: string,
  tilt: ModalityTilt,
): { instr: string; modalityLabel: string | null } {
  switch (tilt) {
    case "story_rich":
      return {
        instr: `${instr} (Story cue: read aloud & discuss the scene.)`,
        modalityLabel: "Story-Rich",
      };
    case "hands_on":
      return {
        instr: `${instr} (Hands-on cue: model with paper strips or desk kit.)`,
        modalityLabel: "Hands-On PBL",
      };
    case "game_visual":
      return {
        instr: `${instr} (Visual cue: trace the diagram step by step.)`,
        modalityLabel: "Game & Visual",
      };
    default:
      return { instr, modalityLabel: null };
  }
}

function normalizeSubjectForCheck(subject: string): BuilderSubject | null {
  if (
    subject === "math" ||
    subject === "ela" ||
    subject === "science" ||
    subject === "social_studies" ||
    subject === "art"
  ) {
    return subject;
  }
  return null;
}

function stopKeyForBlock(block: MosaicBlock, idx: number): "hook" | "ela" | "art" | "math" | "science" | null {
  if (idx === 0 || block.id === "hook") return "hook";
  if (block.id === "ela" || block.subject === "ela") return "ela";
  if (block.id === "art" || block.subject === "art") return "art";
  if (block.id === "math" || block.subject === "math") return "math";
  if (block.id === "science" || block.subject === "science") return "science";
  return null;
}

/**
 * Pure deterministic deck weaver: applies up to MAX_ACTIVE_BUILDER_DIRECTIVES
 * active directives onto a base deck while preserving locked CCSS standards,
 * video embeds, choice correctness, and 3D world stop indices (0..4).
 */
export function applyBuilderDirectivesToDeck(args: {
  deck: readonly MosaicBlock[];
  lessonTitle: string;
  packId: PackId;
  directives: readonly BuilderDirective[];
}): {
  lessonTitle: string;
  blocks: SteeredMosaicBlock[];
  activeThemes: Array<{ id: string; title: string; accentColor: string; intensity: BlendIntensity }>;
} {
  const activeForPack = args.directives
    .filter((d) => d.status === "active")
    .sort((a, b) => a.priority - b.priority)
    .map((d) => ({
      directive: d,
      intensity: resolveEffectiveIntensity(d, args.packId),
    }))
    .filter((item): item is { directive: BuilderDirective; intensity: BlendIntensity } => item.intensity !== null)
    .slice(0, MAX_ACTIVE_BUILDER_DIRECTIVES);

  if (activeForPack.length === 0) {
    return {
      lessonTitle: args.lessonTitle,
      blocks: args.deck.map((b) => ({ ...b })),
      activeThemes: [],
    };
  }

  let blocks: SteeredMosaicBlock[] = args.deck.map((b) => ({ ...b }));
  const injectedSpotlights: SteeredMosaicBlock[] = [];

  // Apply secondary first, primary second so primary directive wins on shared stops
  const orderedForApply = [...activeForPack].reverse();

  for (const { directive, intensity } of orderedForApply) {
    const angle = getPackAngleForDirective(directive, args.packId);
    const ov = directive.packOverrides?.[args.packId];
    const edits = ov?.blockEdits ?? {};

    blocks = blocks.map((block, idx) => {
      const stopKey = stopKeyForBlock(block, idx);
      const subj = normalizeSubjectForCheck(block.subject);
      const isCoreTarget =
        idx === 0 ||
        (subj !== null && directive.targetSubjects.includes(subj));

      let shouldSteer = false;
      if (intensity === "subtle") {
        shouldSteer = idx === 0;
      } else {
        shouldSteer = idx < 5 && isCoreTarget;
      }

      let nextTitle = block.title;
      let nextInstr = block.instr;
      let steered = Boolean(block.steeredBy);
      let modalityLabel: string | null = block.steeredBy?.modalityLabel ?? null;

      if (shouldSteer && stopKey && angle.stops[stopKey]) {
        const snippet = angle.stops[stopKey]!;
        nextTitle = snippet.title;
        const baseInstr =
          block.kind === "game.math"
            ? `${snippet.instr} ${block.instr}`
            : snippet.instr;
        const tilted = applyModalityTilt(baseInstr, directive.modalityTilt);
        nextInstr = tilted.instr;
        modalityLabel = tilted.modalityLabel;
        steered = true;
      }

      const manualEdit = edits[block.id];
      const edited = Boolean(manualEdit?.title || manualEdit?.instr);
      if (manualEdit?.title) nextTitle = manualEdit.title;
      if (manualEdit?.instr) nextInstr = manualEdit.instr;

      if (!steered && !edited) {
        return block;
      }

      return {
        ...block,
        title: nextTitle,
        instr: nextInstr,
        steeredBy: {
          directiveId: directive.id,
          directiveTitle: directive.title,
          accentColor: directive.accentColor,
          injected: false,
          edited,
          modalityLabel,
        },
      };
    });

    if (intensity === "spotlight") {
      const spotId = `builder_spotlight_${directive.id.slice(0, 8)}`;
      const manualSpotEdit = edits[spotId] ?? edits["builder_spotlight"];
      const tilted = applyModalityTilt(
        manualSpotEdit?.instr || angle.spotlightBlock.instr,
        directive.modalityTilt,
      );

      injectedSpotlights.push({
        ...byId("text.read"),
        id: spotId,
        role: "next",
        kind: "text.read",
        subject: "hook",
        standardCode: "THEME",
        title: manualSpotEdit?.title || angle.spotlightBlock.title,
        instr: tilted.instr,
        passage: angle.spotlightBlock.passage,
        cta: angle.spotlightBlock.cta,
        h: 168,
        span: 1,
        demo: true,
        steeredBy: {
          directiveId: directive.id,
          directiveTitle: directive.title,
          accentColor: directive.accentColor,
          injected: true,
          edited: Boolean(manualSpotEdit?.title || manualSpotEdit?.instr),
          modalityLabel: tilted.modalityLabel,
        },
      });
    }
  }

  // Insert injected spotlight blocks right after index 4 (5 core stops)
  // so 3D world stops (deck.slice(0, 5)) remain untouched.
  if (injectedSpotlights.length > 0) {
    const head = blocks.slice(0, 5);
    const tail = blocks.slice(5);
    blocks = [...head, ...injectedSpotlights, ...tail];
  }

  const primary = activeForPack[0]!.directive;
  const primaryAngle = getPackAngleForDirective(primary, args.packId);

  return {
    lessonTitle: `${args.lessonTitle} · ${primaryAngle.lensSubtitle}`,
    blocks,
    activeThemes: activeForPack.map(({ directive, intensity }) => ({
      id: directive.id,
      title: directive.title,
      accentColor: directive.accentColor,
      intensity,
    })),
  };
}

export function buildAllPackPreviews(args: {
  directives: readonly BuilderDirective[];
  baseDeckForPack: (packId: PackId) => { lessonTitle: string; blocks: MosaicBlock[] };
}): PackPreviewSummary[] {
  return CANONICAL_PACK_IDS.map((packId) => {
    const base = args.baseDeckForPack(packId);
    const applied = applyBuilderDirectivesToDeck({
      deck: base.blocks,
      lessonTitle: base.lessonTitle,
      packId,
      directives: args.directives,
    });
    const primary = args.directives.find((d) => d.status === "active") ?? args.directives[0];
    const effectiveIntensity = primary
      ? resolveEffectiveIntensity(primary, packId)
      : null;
    const angle = primary ? getPackAngleForDirective(primary, packId) : null;

    return {
      packId,
      effectiveIntensity,
      lensSubtitle:
        effectiveIntensity && angle
          ? angle.lensSubtitle
          : "Core standards only (theme muted for this group)",
      steeredCount: applied.blocks.filter((b) => b.steeredBy && !b.steeredBy.injected).length,
      hasSpotlight: applied.blocks.some((b) => b.steeredBy?.injected),
      lessonTitle: applied.lessonTitle,
      blocks: applied.blocks,
    };
  });
}
