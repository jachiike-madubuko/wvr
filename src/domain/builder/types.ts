import type { MosaicBlock } from "@/lib/student-path/deck";
import type { PackId } from "@/lib/switch-requests/model";

export const MAX_ACTIVE_BUILDER_DIRECTIVES = 2;

export const BUILDER_SUBJECTS = [
  "math",
  "ela",
  "science",
  "social_studies",
  "art",
] as const;

export type BuilderSubject = (typeof BUILDER_SUBJECTS)[number];

export const CANONICAL_PACK_IDS: readonly PackId[] = [
  "pack_space",
  "pack_cooking",
  "pack_video_games",
  "pack_music",
  "pack_fashion",
  "pack_animals",
];

export type BlendIntensity = "subtle" | "balanced" | "spotlight";
export type ModalityTilt = "balanced" | "story_rich" | "hands_on" | "game_visual";
export type DirectiveStatus = "active" | "scheduled" | "paused";

export type PackBlockEdit = {
  title?: string;
  instr?: string;
};

export type PackOverride = {
  disabled?: boolean;
  intensity?: BlendIntensity;
  blockEdits?: Record<string, PackBlockEdit>;
};

export type BuilderDirective = {
  id: string;
  presetId: string | null;
  title: string;
  summary: string;
  keyFacts: string[];
  vocab: string[];
  accentColor: string;
  startDate: string;
  endDate: string;
  status: DirectiveStatus;
  priority: 1 | 2;
  blendIntensity: BlendIntensity;
  modalityTilt: ModalityTilt;
  targetSubjects: BuilderSubject[];
  targetPackIds: PackId[];
  packOverrides: Partial<Record<PackId, PackOverride>>;
  isDemo?: boolean;
  updatedAt?: string;
};

export type BuilderDirectiveInput = Omit<BuilderDirective, "id" | "isDemo" | "updatedAt">;

export type StopSkinSnippet = {
  title: string;
  instr: string;
};

export type PackThemeAngle = {
  lensSubtitle: string;
  spotlightBlock: {
    title: string;
    instr: string;
    passage: string[];
    cta: string;
  };
  stops: Partial<Record<"hook" | "ela" | "art" | "math" | "science", StopSkinSnippet>>;
};

export type BuilderPreset = {
  id: string;
  label: string;
  tagline: string;
  accentColor: string;
  defaultSummary: string;
  defaultKeyFacts: string[];
  defaultVocab: string[];
  defaultSubjects: BuilderSubject[];
  angles: Record<PackId, PackThemeAngle>;
};

export type SteeredBlockMeta = {
  directiveId: string;
  directiveTitle: string;
  accentColor: string;
  injected: boolean;
  edited: boolean;
  modalityLabel: string | null;
};

export type SteeredMosaicBlock = MosaicBlock & {
  steeredBy?: SteeredBlockMeta;
};

export type PackPreviewSummary = {
  packId: PackId;
  effectiveIntensity: BlendIntensity | null;
  lensSubtitle: string;
  steeredCount: number;
  hasSpotlight: boolean;
  lessonTitle: string;
  blocks: SteeredMosaicBlock[];
};
