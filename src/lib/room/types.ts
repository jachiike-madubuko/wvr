import type { StudentAlert } from "@/domain/alerts/rules";
import type { BuilderDirective } from "@/domain/builder/types";
import type { PaceBand, PaceCalendarBlock, PacePin, PaceSession } from "@/domain/pace/pace";
import type { EquippedLoadout } from "@/lib/collectibles/catalog";
import type { PackId, SwitchRequest, SwitchTimelineEntry } from "@/lib/switch-requests/model";

export type DemoProfile = "sales_walkthrough" | "interactive_onboarding";

export const PACK_COLORS: Record<string, string> = {
  pack_cooking: "#f87171",
  pack_video_games: "#60a5fa",
  pack_space: "#38bdf8",
  pack_music: "#c88dfc",
  pack_fashion: "#f472b6",
  pack_animals: "#48e29a",
};

export type RoomPack = {
  id: string;
  label: string;
  color: string;
};

export type InterventionStatus = "none" | "pending" | "resolved";

export type RoomStudent = {
  id: string;
  firstName: string;
  packId: string;
  topInterests: PackId[];
  version: number;
  paceBand: PaceBand;
  subjectBands: Record<string, PaceBand>;
  subjectWeeks?: Record<string, number>;
  currentLessonTitle: string | null;
  currentPathToken: string | null;
  equipped?: EquippedLoadout;
  switchRequest?: SwitchRequest | null;
  switchCredits?: number;
  isDemo?: boolean;
  interventionStatus?: InterventionStatus;
  alert?: StudentAlert | null;
  creditsEarned?: number;
  creditTarget?: number;
};

export type RoomCalendarBlock = PaceCalendarBlock & {
  title: string;
  subjects: string[];
};

export type RoomSnapshot = {
  classId: string;
  className: string;
  grade: number;
  demoProfile: DemoProfile;
  hasDemoData: boolean;
  demoStudentCount: number;
  realStudentCount: number;
  packs: RoomPack[];
  students: RoomStudent[];
  blocks: RoomCalendarBlock[];
  sessions: PaceSession[];
  switchTimeline?: SwitchTimelineEntry[];
  builderDirectives?: BuilderDirective[];
};

export type MoveStudentPayload = {
  studentId: string;
  toPackId: string;
  expectedVersion: number;
};
