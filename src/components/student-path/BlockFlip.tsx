"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { StudentAvatarHalo } from "@/components/avatars/StudentAvatar";
import type { BuilderDirective } from "@/domain/builder/types";
import { applyBuilderDirectivesToDeck } from "@/domain/builder/weave";
import { nodeLook } from "@/lib/avatars/look";
import { FACE } from "@/lib/blocks/library";
import { loadoutFromCollectibles } from "@/lib/collectibles/catalog";
import { PACK_COLORS } from "@/lib/room/types";
import type {
  StudentCollectiblesBundle,
  StudentRosterItem,
} from "@/lib/student-path/data";
import {
  adaptDeckForPack,
  buildMosaicDeck,
  isBlockUnlocked,
  resolveInitialStudent,
  type MosaicBlock,
  type RawPathPayload,
} from "@/lib/student-path/deck";
import {
  MOSAIC_ROW_UNIT,
  mosaicRowSpan,
  mosaicTileHeight,
} from "@/lib/student-path/mosaic-layout";
import {
  mergeEquippedInventory,
  toWorldBlocks,
  toWorldInventory,
} from "@/lib/student-path/world-adapter";
import {
  interestForPack,
  type PackId,
  type StudentSwitchState,
  type SwitchRequest,
} from "@/lib/switch-requests/model";
import { BlockActivityCard, type BlockSubmitResult } from "./BlockActivityCard";
import { StudentSwitchModal } from "./StudentSwitchModal";
import { TrophyBagPanel } from "./TrophyBagPanel";
import { mapPackIdToBiome } from "./world/biomes";
import { buildCompletionEvent } from "./world/logic";
import type {
  EquippedLoadout as WorldEquippedLoadout,
  InventoryItemRecord,
  WorldBlockCompletion,
} from "./world/types";

const StudentWorldView = dynamic(
  () => import("./world/StudentWorldView").then((m) => m.StudentWorldView),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-black text-sm text-slate-300">
        Loading 3D world...
      </div>
    ),
  },
);

type FlipRect = { left: number; top: number; width: number; height: number };
type FlipState = {
  id: string;
  rect: FlipRect;
  phase: "unsettled" | "open";
};

export function BlockFlip({
  token,
  payload,
  initialCompletedIds,
  roster,
  initialStudentId,
  initialView = "world",
  initialCollectiblesByStudent,
  initialSwitchRequestsByStudent,
  builderDirectives,
  simulationEnabled = false,
  demoStudentIds,
}: {
  token: string;
  payload: RawPathPayload;
  initialCompletedIds: string[];
  roster: StudentRosterItem[];
  initialStudentId?: string | null;
  initialView?: "world" | "blocks";
  initialCollectiblesByStudent?: Record<string, StudentCollectiblesBundle>;
  initialSwitchRequestsByStudent?: Record<string, StudentSwitchState>;
  builderDirectives?: BuilderDirective[];
  simulationEnabled?: boolean;
  demoStudentIds?: string[];
}) {
  const baseDeck = useMemo(() => buildMosaicDeck(payload), [payload]);
  const initialStudent = useMemo(
    () => resolveInitialStudent(roster, initialStudentId),
    [roster, initialStudentId],
  );
  const [student, setStudent] = useState<StudentRosterItem | null>(initialStudent);
  const [activeTab, setActiveTab] = useState<"blocks" | "world" | "inventory">(initialView);
  const [collectiblesByStudent, setCollectiblesByStudent] = useState<
    Record<string, StudentCollectiblesBundle>
  >(() => initialCollectiblesByStudent ?? {});
  // ponytail: open_student_path returns token-level progress; isolated per student in client state on Switch until per-student session hydrate is needed.
  const [completedByStudent, setCompletedByStudent] = useState<Record<string, string[]>>(() =>
    initialStudent ? { [initialStudent.id]: initialCompletedIds } : {},
  );
  const completedIds = useMemo(
    () => (student ? (completedByStudent[student.id] ?? []) : []),
    [student, completedByStudent],
  );
  const currentPackId = student ? collectiblesByStudent[student.id]?.packId : undefined;
  const { lessonTitle, blocks: deck, activeThemes } = useMemo(() => {
    const adapted = adaptDeckForPack(
      baseDeck,
      currentPackId,
      payload.title ?? "Sunny and her sister on Station Luna",
    );
    return applyBuilderDirectivesToDeck({
      deck: adapted.blocks,
      lessonTitle: adapted.lessonTitle,
      packId: (currentPackId as PackId | undefined) ?? (payload.packId as PackId | undefined) ?? "pack_space",
      directives: builderDirectives ?? [],
    });
  }, [baseDeck, currentPackId, payload.title, payload.packId, builderDirectives]);
  const worldBlocks = useMemo(() => toWorldBlocks(deck.slice(0, 5)), [deck]);
  const [switchRequestsByStudent, setSwitchRequestsByStudent] = useState<
    Record<string, StudentSwitchState>
  >(() => initialSwitchRequestsByStudent ?? {});
  const [submittingSwitch, setSubmittingSwitch] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);
  const [selectedForcePickId, setSelectedForcePickId] = useState<PackId | null>(null);
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);
  const [simBusy, setSimBusy] = useState(false);
  const [simToast, setSimToast] = useState<string | null>(null);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);

  // Flip & tile feedback state
  const [flip, setFlip] = useState<FlipState | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [justUnlockedId, setJustUnlockedId] = useState<string | null>(null);
  const [viewport, setViewport] = useState({ width: 800, height: 800 });
  const flipTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const sync = () =>
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    sync();
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("resize", sync);
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const activeBlock = useMemo(
    () => (flip ? deck.find((b) => b.id === flip.id) ?? null : null),
    [flip, deck],
  );
  const flipOpen = flip?.phase === "open";

  const closeFlip = useCallback(() => {
    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setFlip((cur) => (cur ? { ...cur, phase: "unsettled" } : null));
    closeTimerRef.current = window.setTimeout(() => {
      setFlip(null);
    }, 480);
  }, []);

  useEffect(() => {
    if (!flip || switchModalOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFlip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flip, switchModalOpen, closeFlip]);

  const openTile = (
    block: MosaicBlock,
    unlocked: boolean,
    done: boolean,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    if (flip || switchModalOpen) return;
    if (!unlocked || done) {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      setShakeId(block.id);
      shakeTimerRef.current = window.setTimeout(() => setShakeId(null), 520);
      return;
    }

    const r = event.currentTarget.getBoundingClientRect();

    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);

    const rect: FlipRect = {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
    };
    setFlip({ id: block.id, rect, phase: "unsettled" });
    flipTimerRef.current = window.setTimeout(() => {
      setFlip((cur) =>
        cur && cur.id === block.id ? { ...cur, phase: "open" } : cur,
      );
    }, 20);
  };

  const handleAskSwitch = async (toPackId: PackId) => {
    if (!student || submittingSwitch) return;
    setSubmittingSwitch(true);
    setSwitchError(null);
    try {
      const res = await fetch(
        `/api/student-path/${encodeURIComponent(token)}/switch-request`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentId: student.id, toPackId }),
        },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        request?: SwitchRequest;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.request) {
        setSwitchError(data.error ?? "Could not send request.");
        return;
      }
      setSwitchRequestsByStudent((prev) => ({
        ...prev,
        [student.id]: { active: data.request!, lastDenied: null },
      }));
      setAppliedNotice(null);
    } catch {
      setSwitchError("Network error while sending request.");
    } finally {
      setSubmittingSwitch(false);
    }
  };

  const handleConfirmForcePick = async (toPackId: PackId) => {
    if (!student || submittingSwitch) return;
    setSubmittingSwitch(true);
    setSwitchError(null);
    try {
      const res = await fetch(
        `/api/student-path/${encodeURIComponent(token)}/switch-pick`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentId: student.id, toPackId }),
        },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        packId?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.packId) {
        setSwitchError(data.error ?? "Could not save pick.");
        return;
      }
      setCollectiblesByStudent((prev) => {
        const cur = prev[student.id] ?? { packId: "pack_space", items: [] };
        return {
          ...prev,
          [student.id]: { ...cur, packId: data.packId! },
        };
      });
      setSwitchRequestsByStudent((prev) => ({
        ...prev,
        [student.id]: { active: null, lastDenied: null },
      }));
      setSelectedForcePickId(null);
      setAppliedNotice(interestForPack(data.packId).label);
    } catch {
      setSwitchError("Network error while saving pick.");
    } finally {
      setSubmittingSwitch(false);
    }
  };

  const saveBlockSession = useCallback(
    async (args: {
      studentId: string;
      block: MosaicBlock;
      completedBlockIds: string[];
      dwellMs: number;
      attempts: number;
      wrongChoices: string[];
    }): Promise<boolean> => {
      const res = await fetch(
        `/api/student-path/${encodeURIComponent(token)}/session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId: args.studentId,
            completedBlockIds: args.completedBlockIds,
            blockMs: { [args.block.id]: args.dwellMs },
            blockEvents: [
              {
                blockId: args.block.id,
                subject: args.block.subject,
                attempts: Math.max(1, args.attempts),
                durationSec: Math.max(1, Math.round(args.dwellMs / 1000)),
                errorLog: args.wrongChoices,
              },
            ],
          }),
        },
      );
      return res.ok;
    },
    [token],
  );

  const handleFlipSubmit = useCallback(
    async (result: BlockSubmitResult): Promise<boolean> => {
      if (!student) return false;
      const nextCompleted = completedIds.includes(result.block.id)
        ? completedIds
        : [...completedIds, result.block.id];
      const ok = await saveBlockSession({
        studentId: student.id,
        block: result.block,
        completedBlockIds: nextCompleted,
        dwellMs: result.dwellMs,
        attempts: result.attempts,
        wrongChoices: result.wrongChoices,
      });
      if (ok) {
        const currentIdx = deck.findIndex((b) => b.id === result.block.id);
        const nextBlock = deck[currentIdx + 1];
        setCompletedByStudent((prev) => ({ ...prev, [student.id]: nextCompleted }));
        if (nextBlock) setJustUnlockedId(nextBlock.id);
      }
      return ok;
    },
    [student, completedIds, deck, saveBlockSession],
  );

  const handleWorldBlockComplete = useCallback(
    async (event: WorldBlockCompletion) => {
      if (!student) return;
      const mosaicBlock = deck.find((b) => b.id === event.blockId);
      if (!mosaicBlock) return;
      const ok = await saveBlockSession({
        studentId: student.id,
        block: mosaicBlock,
        completedBlockIds: event.completedBlockIds,
        dwellMs: event.dwellMs,
        attempts: event.attempts,
        wrongChoices: event.errorLog,
      });
      if (ok) {
        setCompletedByStudent((prev) => ({
          ...prev,
          [student.id]: event.completedBlockIds,
        }));
      }
    },
    [student, deck, saveBlockSession],
  );

  const handleWorldEquipChange = useCallback(
    (_nextLoadout: WorldEquippedLoadout, nextInventory: InventoryItemRecord[]) => {
      if (!student) return;
      setCollectiblesByStudent((prev) => {
        const cur = prev[student.id] ?? { packId: "pack_space", items: [] };
        return {
          ...prev,
          [student.id]: {
            ...cur,
            items: mergeEquippedInventory(cur.items, nextInventory),
          },
        };
      });
    },
    [student],
  );

  const showSimulationControls =
    simulationEnabled &&
    Boolean(student) &&
    (!demoStudentIds || (student ? demoStudentIds.includes(student.id) : false));

  const runSimulation = async (kind: "fast" | "struggling") => {
    if (!student || simBusy) return;
    setSimBusy(true);
    setSimToast(null);
    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "simulate",
          kind,
          studentId: student.id,
          token,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          result?: { completedBlockIds?: string[] };
        };
        if (Array.isArray(json.result?.completedBlockIds)) {
          setCompletedByStudent((prev) => ({
            ...prev,
            [student.id]: json.result!.completedBlockIds!,
          }));
        }
        setSimToast(
          `Simulated ${kind} student for ${student.firstName}. Open their profile to see it.`,
        );
      } else {
        setSimToast("Simulation failed.");
      }
    } catch {
      setSimToast("Simulation failed.");
    } finally {
      setSimBusy(false);
    }
  };

  const handleDemoSetCredits = async (nextCredits: number) => {
    if (!student || simBusy) return;
    const prevCredits = collectiblesByStudent[student.id]?.credits ?? 4;
    setCollectiblesByStudent((prev) => {
      const cur = prev[student.id] ?? { packId: "pack_space", items: [] };
      return {
        ...prev,
        [student.id]: { ...cur, credits: nextCredits },
      };
    });
    setSimBusy(true);
    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "set_credits",
          studentId: student.id,
          credits: nextCredits,
        }),
      });
      if (!res.ok) {
        setCollectiblesByStudent((prev) => {
          const cur = prev[student.id] ?? { packId: "pack_space", items: [] };
          return {
            ...prev,
            [student.id]: { ...cur, credits: prevCredits },
          };
        });
      }
    } catch {
      setCollectiblesByStudent((prev) => {
        const cur = prev[student.id] ?? { packId: "pack_space", items: [] };
        return {
          ...prev,
          [student.id]: { ...cur, credits: prevCredits },
        };
      });
    } finally {
      setSimBusy(false);
    }
  };

  if (!student) {
    return (
      <main
        data-testid="roster-picker"
        style={{ background: "var(--student-bg)" }}
        className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-6 px-6 py-12 text-[#f6f1ea]"
      >
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#58b6fa]">
            {payload.packLabel ?? "Grade 2 · Space"}
          </p>
          <h1
            className="mt-2 text-3xl font-bold"
            style={{ fontFamily: "var(--font-serif-display)" }}
          >
            {payload.title ?? "Sunny and her sister on Station Luna"}
          </h1>
          {token === "demo-space-lesson" && (
            <Link
              href="/"
              data-testid="demo-back-home"
              className="mt-3 inline-block rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#cbd5e1] hover:bg-white/10"
            >
              ← Home
            </Link>
          )}
        </div>

        <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
          {roster.map((item) => {
            const bundle = collectiblesByStudent[item.id] ?? {
              packId: "pack_space",
              items: [],
            };
            const equipped = loadoutFromCollectibles(bundle.items);
            const ringColor = PACK_COLORS[bundle.packId] ?? "#38bdf8";

            return (
              <button
                key={item.id}
                type="button"
                data-student-pick={item.firstName}
                onClick={() => {
                  setStudent(item);
                  setActiveTab(initialView);
                  setSwitchError(null);
                  setSelectedForcePickId(null);
                  setAppliedNotice(null);
                }}
                className="flex flex-col items-center gap-2.5 rounded-2xl border border-white/15 bg-[#12151f] px-4 py-5 text-lg font-bold text-[#f6f1ea] transition-transform hover:-translate-y-0.5 hover:border-[#58b6fa]"
              >
                <StudentAvatarHalo
                  seed={item.id}
                  look={nodeLook(item.id)}
                  equipped={equipped}
                  ringColor={ringColor}
                  size="sm"
                />
                <span>{item.firstName}</span>
              </button>
            );
          })}
        </div>
      </main>
    );
  }

  const doneCount = deck.filter((b) => completedIds.includes(b.id)).length;
  const studentBundle = collectiblesByStudent[student.id] ?? {
    packId: "pack_space",
    items: [],
  };
  const currentInterest = interestForPack(studentBundle.packId);
  const studentSwitchState = switchRequestsByStudent[student.id] ?? {
    active: null,
    lastDenied: null,
  };
  const studentLoadout = loadoutFromCollectibles(studentBundle.items);
  const studentRingColor = PACK_COLORS[studentBundle.packId] ?? "#38bdf8";
  const studentLook = nodeLook(student.id);
  const worldInventory = toWorldInventory(studentBundle.items);

  const isMathGame = activeBlock?.kind === "game.math";
  const focusW = isMathGame
    ? Math.min(920, viewport.width * 0.94)
    : Math.min(460, viewport.width * 0.92);
  const focusH = isMathGame
    ? Math.min(720, Math.max(560, viewport.height * 0.88))
    : Math.min(620, Math.max(500, viewport.height * 0.8));
  const targetBox: FlipRect = {
    left: Math.max(12, (viewport.width - focusW) / 2),
    top: Math.max(24, (viewport.height - focusH) / 2),
    width: focusW,
    height: focusH,
  };
  const flipBox = flip ? (flipOpen ? targetBox : flip.rect) : null;
  const flipFace = activeBlock ? FACE[activeBlock.role] : null;
  const activeIndex = activeBlock
    ? deck.findIndex((b) => b.id === activeBlock.id)
    : -1;

  return (
    <div style={{ background: "var(--student-bg)" }} className="min-h-screen">
      <main
        className={`mx-auto flex min-h-screen flex-col text-[#f6f1ea] ${
          activeTab === "world"
            ? "w-full gap-0"
            : activeTab === "inventory"
              ? "max-w-[980px] gap-3.5 px-4 py-4"
              : "max-w-[760px] gap-3.5 px-4 py-4"
        }`}
      >
        {/* Condensed single-row student header + tabs */}
        <header
          className={`flex flex-wrap items-center justify-between gap-3 border-b border-white/10 ${
            activeTab === "world" ? "min-h-16 px-4 py-2" : "pb-2.5"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div data-testid="student-deck-avatar" className="shrink-0">
              <StudentAvatarHalo
                seed={student.id}
                look={nodeLook(student.id)}
                equipped={studentLoadout}
                ringColor={studentRingColor}
                size="sm"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[#f6f1ea]">
                  {student.firstName}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#58b6fa]">
                  Grade 2 · {currentInterest.label}
                </span>
                <span
                  data-testid="deck-progress"
                  className="text-xs text-[#8892b0]"
                >
                  {doneCount} of {deck.length} done
                </span>
              </div>
              {(activeTab === "blocks" || activeTab === "world") && (
                <h1
                  className="truncate text-lg font-bold leading-tight"
                  style={{ fontFamily: "var(--font-serif-display)" }}
                >
                  {lessonTitle}
                </h1>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav aria-label="Student views" className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="student-tab-blocks"
                onClick={() => {
                  setActiveTab("blocks");
                  setSwitchError(null);
                  setSelectedForcePickId(null);
                  setAppliedNotice(null);
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === "blocks"
                    ? "bg-[#58b6fa] text-[#08121e]"
                    : "bg-[#121622] text-[#cbd5e1] hover:text-white"
                }`}
              >
                Blocks
              </button>
              <button
                type="button"
                data-testid="student-tab-world"
                onClick={() => {
                  if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
                  if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
                  setFlip(null);
                  setActiveTab("world");
                  setSwitchError(null);
                  setSelectedForcePickId(null);
                  setAppliedNotice(null);
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === "world"
                    ? "bg-[#58b6fa] text-[#08121e]"
                    : "bg-[#121622] text-[#cbd5e1] hover:text-white"
                }`}
              >
                3D World
              </button>
              <button
                type="button"
                data-testid="student-tab-trophy-bag"
                onClick={() => {
                  setActiveTab("inventory");
                  setSwitchError(null);
                  setSelectedForcePickId(null);
                }}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === "inventory"
                    ? "bg-[#58b6fa] text-[#08121e]"
                    : "bg-[#121622] text-[#cbd5e1] hover:text-white"
                }`}
              >
                <span>Trophy Bag</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    activeTab === "inventory"
                      ? "bg-[#08121e]/15 text-[#08121e]"
                      : "bg-white/10 text-[#cbd5e1]"
                  }`}
                >
                  {studentBundle.items.length}
                </span>
              </button>
            </nav>

            {showSimulationControls && activeTab === "inventory" && (
              <div
                className="flex items-center gap-1"
                role="group"
                aria-label="Demo credits"
              >
                <button
                  type="button"
                  data-testid="demo-add-credits"
                  disabled={simBusy || (studentBundle.credits ?? 4) >= 10}
                  onClick={() =>
                    void handleDemoSetCredits(
                      Math.min(10, (studentBundle.credits ?? 4) + 2),
                    )
                  }
                  className="rounded-full border border-dashed border-white/25 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-[#cbd5e1] transition-colors hover:border-white/40 hover:bg-white/10 disabled:opacity-45"
                >
                  +2 cr
                </button>
                <button
                  type="button"
                  data-testid="demo-fill-credits"
                  disabled={simBusy || (studentBundle.credits ?? 4) >= 10}
                  onClick={() => void handleDemoSetCredits(10)}
                  className="rounded-full border border-dashed border-[#48e29a]/40 bg-[#48e29a]/10 px-2.5 py-1 text-[11px] font-semibold text-[#6ee7b7] transition-colors hover:bg-[#48e29a]/20 disabled:opacity-45"
                >
                  Set 10 cr
                </button>
              </div>
            )}
            {showSimulationControls && (activeTab === "world" || activeTab === "blocks") && (
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Demo simulation"
              >
                {(["fast", "struggling"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    data-testid={`simulate-${kind}`}
                    disabled={simBusy}
                    onClick={() => void runSimulation(kind)}
                    className="rounded-full border border-dashed border-white/25 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold text-[#cbd5e1] transition-colors hover:border-white/40 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#58b6fa] disabled:opacity-45"
                  >
                    {kind === "fast"
                      ? "Simulate fast student"
                      : "Simulate struggling student"}
                  </button>
                ))}
              </div>
            )}
            {activeThemes.length > 0 && (
              <span
                data-testid="student-active-theme"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-200"
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: activeThemes[0]!.accentColor }}
                />
                <span>{activeThemes[0]!.title}</span>
              </span>
            )}
            {token === "demo-space-lesson" && (
              <Link
                href="/"
                data-testid="demo-back-home"
                className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-[#cbd5e1] hover:bg-white/10"
              >
                ← Home
              </Link>
            )}
            <button
              type="button"
              data-testid="switch-student-btn"
              onClick={() => {
                if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
                if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
                setFlip(null);
                setSwitchModalOpen(true);
              }}
              className="rounded-full border border-white/15 px-3 py-1 text-xs font-semibold text-[#cbd5e1] hover:bg-white/10"
            >
              Switch
            </button>
          </div>
        </header>

        {simToast && (
          <div
            data-testid="sim-toast"
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-[#58b6fa]/40 bg-[#58b6fa]/10 px-4 py-2 text-xs text-[#e2e8f0]"
          >
            <span>{simToast}</span>
            <div className="flex items-center gap-2">
              <Link
                href={`/students/${student.id}`}
                className="rounded-full border border-[#58b6fa]/40 bg-[#58b6fa]/15 px-2.5 py-1 text-[11px] font-semibold text-[#93c5fd] hover:bg-[#58b6fa]/25"
              >
                Open profile ↗
              </Link>
              <button
                type="button"
                aria-label="Dismiss simulation notice"
                onClick={() => setSimToast(null)}
                className="rounded-lg px-2 py-0.5 text-xs text-[#cbd5e1] hover:bg-white/10"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {activeTab === "world" ? (
          <div
            data-testid="student-world-stage"
            className="relative h-[calc(100dvh-64px)] w-full overflow-hidden"
          >
            <StudentWorldView
              student={{ id: student.id, firstName: student.firstName }}
              avatar={{
                face: studentLook.face,
                hair: studentLook.hair,
                shirt: studentLook.shirt,
                ringColor: studentRingColor,
              }}
              biome={mapPackIdToBiome(studentBundle.packId)}
              lessonTitle={lessonTitle}
              blocks={worldBlocks}
              completedIds={completedIds}
              inventory={worldInventory}
              standalone={false}
              hideTopBar={true}
              onBlockComplete={handleWorldBlockComplete}
              onEquipChange={handleWorldEquipChange}
              onRequest2DFallback={() => setActiveTab("blocks")}
              renderBlockOverlay={({ block, stopIndex, onComplete, onClose }) => {
                const mosaicBlock =
                  deck[stopIndex] ?? deck.find((b) => b.id === block.id);
                if (!mosaicBlock) return null;
                return (
                  <div
                    className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[3px]"
                    onClick={(e) => {
                      if (e.target === e.currentTarget) onClose();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") onClose();
                    }}
                  >
                    <div
                      data-testid="world-block-modal"
                      className={
                        mosaicBlock.kind === "game.math"
                          ? "h-[min(740px,90vh)] w-[min(920px,94vw)]"
                          : "h-[min(620px,84vh)] w-[min(460px,92vw)]"
                      }
                    >
                      <BlockActivityCard
                        key={`${student.id}:${mosaicBlock.id}`}
                        block={mosaicBlock}
                        index={stopIndex}
                        done={completedIds.includes(mosaicBlock.id)}
                        studentId={student.id}
                        token={token}
                        burstDelayMs={0}
                        onClose={onClose}
                        onSubmit={async (result) => {
                          const now = Date.now();
                          const event = buildCompletionEvent({
                            block,
                            openedAtMs: now - result.dwellMs,
                            nowMs: now,
                            attempts: result.attempts,
                            errorLog: result.wrongChoices,
                            existingCompletedIds: completedIds,
                            orderedBlocks: worldBlocks,
                          });
                          onComplete(event);
                          return true;
                        }}
                      />
                    </div>
                  </div>
                );
              }}
            />
          </div>
        ) : activeTab === "inventory" ? (
          <TrophyBagPanel
            studentId={student.id}
            firstName={student.firstName}
            packId={studentBundle.packId}
            topInterests={studentBundle.topInterests}
            credits={studentBundle.credits ?? 4}
            records={studentBundle.items}
            switchState={studentSwitchState}
            selectedPickId={selectedForcePickId}
            appliedNotice={appliedNotice}
            submittingSwitch={submittingSwitch}
            switchError={switchError}
            onAskSwitch={(toPackId) => void handleAskSwitch(toPackId)}
            onSelectPick={(toPackId) => setSelectedForcePickId(toPackId)}
            onConfirmPick={(toPackId) => void handleConfirmForcePick(toPackId)}
            onCancelPick={() => setSelectedForcePickId(null)}
          />
        ) : (
          <div
            data-testid="mosaic-grid"
            className="grid grid-cols-2 gap-x-4 gap-y-0 [grid-auto-flow:dense]"
            style={{ gridAutoRows: `${MOSAIC_ROW_UNIT}px` }}
          >
            {deck.map((block, index) => {
              const unlocked = isBlockUnlocked(index, completedIds, deck);
              const done = completedIds.includes(block.id);
              const hidden = flip?.id === block.id;
              const face = FACE[block.role];
              const wide = block.span === 2;
              const tileHeight = mosaicTileHeight(block.id, student.id);

              return (
                <button
                  key={block.id}
                  type="button"
                  aria-disabled={!unlocked || undefined}
                  data-block-id={block.id}
                  data-role={block.role}
                  data-span={wide ? "2" : undefined}
                  data-tile-height={tileHeight}
                  data-locked={unlocked ? "false" : "true"}
                  data-done={done ? "true" : "false"}
                  data-builder-steered={block.steeredBy ? "true" : undefined}
                  data-builder-spotlight={block.steeredBy?.injected ? "true" : undefined}
                  onClick={(e) => openTile(block, unlocked, done, e)}
                  style={{
                    gridColumn: wide ? "1 / -1" : undefined,
                    gridRowEnd: `span ${mosaicRowSpan(tileHeight)}`,
                    alignSelf: "start",
                    height: tileHeight,
                    borderRadius: "var(--radius-pin)",
                    background: face.bg,
                    color: face.ink,
                    opacity: hidden ? 0 : unlocked ? 1 : 0.55,
                    filter: done ? "saturate(0.92)" : undefined,
                    transform:
                      justUnlockedId === block.id ? "scale(1.03)" : undefined,
                  }}
                  className={`relative flex w-full flex-col justify-between gap-2 p-4 text-left transition-transform ${
                    unlocked && !done
                      ? "cursor-pointer hover:-translate-y-0.5"
                      : "cursor-default"
                  } ${
                    shakeId === block.id
                      ? "wv-pin-shake"
                      : justUnlockedId === block.id
                        ? "wv-pin-glow"
                        : ""
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.16em]">
                      <span>{face.kicker}</span>
                      {block.standardCode && (
                        <span className="rounded-full bg-black/15 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider">
                          {block.standardCode}
                        </span>
                      )}
                      {block.steeredBy?.injected && (
                        <span className="rounded-full bg-black/20 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider">
                          Spotlight
                        </span>
                      )}
                    </span>
                    <span
                      style={{ background: face.ink, color: face.bg }}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black"
                    >
                      {done ? "✓" : index + 1}
                    </span>
                  </div>

                  <span
                    className="text-lg font-semibold leading-snug"
                    style={{ fontFamily: "var(--font-serif-display)" }}
                  >
                    {block.title}
                  </span>

                  <span className="mt-auto text-[10px] font-extrabold uppercase tracking-[0.12em] opacity-75">
                    {done ? "Done" : unlocked ? "Open" : "Locked"}
                    {block.continuation && payload.profile === "sales_walkthrough"
                      ? " · Generated for Demo Purposes"
                      : ""}
                  </span>

                  {!unlocked && (
                    <div
                      aria-hidden="true"
                      style={{
                        borderRadius: "var(--radius-pin)",
                        background:
                          "color-mix(in srgb, var(--student-lock) 72%, transparent)",
                        backdropFilter: "blur(2px)",
                      }}
                      className="absolute inset-0 grid place-items-center"
                    >
                      <svg viewBox="0 0 32 32" width="34" height="34">
                        <rect
                          x="6"
                          y="14"
                          width="20"
                          height="14"
                          rx="4"
                          fill="#d4d4d8"
                        />
                        <path
                          d="M10 14V11a6 6 0 0 1 12 0v3"
                          fill="none"
                          stroke="#d4d4d8"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <circle cx="16" cy="21" r="2.2" fill="#3f3f46" />
                      </svg>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* In-Place 3D Flip Activation Overlay */}
        {flip && activeBlock && flipFace && flipBox && (
          <>
            <button
              type="button"
              aria-label="Close block"
              onClick={closeFlip}
              style={{
                background: flipOpen ? "rgba(0,0,0,0.68)" : "transparent",
                backdropFilter: flipOpen ? "blur(3px)" : undefined,
              }}
              className="fixed inset-0 z-40 border-0 transition-colors"
            />
            <div
              data-testid="block-modal"
              data-flip-phase={flip.phase}
              className="wv-flip-move fixed z-50"
              style={{
                left: flipBox.left,
                top: flipBox.top,
                width: flipBox.width,
                height: flipBox.height,
                perspective: 1600,
              }}
            >
              <div
                className="wv-flip-turn relative h-full w-full"
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotateY(${flipOpen ? 180 : 0}deg)`,
                }}
              >
                {/* Front Face (matches clicked tile) */}
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    borderRadius: "var(--radius-pin)",
                    background: flipFace.bg,
                    color: flipFace.ink,
                  }}
                  className="absolute inset-0 flex items-center justify-center p-4"
                >
                  <p
                    className="m-0 text-xl font-semibold"
                    style={{ fontFamily: "var(--font-serif-display)" }}
                  >
                    {activeBlock.title}
                  </p>
                </div>

                {/* Back Face (interactive activity card) */}
                <BlockActivityCard
                  key={`${student.id}:${activeBlock.id}`}
                  block={activeBlock}
                  index={activeIndex}
                  done={completedIds.includes(activeBlock.id)}
                  studentId={student.id}
                  token={token}
                  mountGame={flipOpen}
                  flipBackface={true}
                  onClose={closeFlip}
                  onSubmit={handleFlipSubmit}
                />
              </div>
            </div>
          </>
        )}

        <StudentSwitchModal
          open={switchModalOpen}
          roster={roster}
          currentStudentId={student.id}
          collectiblesByStudent={collectiblesByStudent}
          onClose={() => setSwitchModalOpen(false)}
          onSelect={(picked) => {
            if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
            if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
            setStudent(picked);
            setActiveTab((cur) => (cur === "inventory" ? initialView : cur));
            setFlip(null);
            setSwitchError(null);
            setSimToast(null);
            setSwitchModalOpen(false);
            if (typeof window !== "undefined") {
              const url = new URL(window.location.href);
              url.searchParams.set("student", picked.id);
              window.history.replaceState(
                null,
                "",
                `${url.pathname}${url.search}${url.hash}`,
              );
            }
          }}
        />
      </main>
    </div>
  );
}
