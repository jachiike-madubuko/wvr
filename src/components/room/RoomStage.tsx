"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_ACTIVE_BUILDER_DIRECTIVES } from "@/domain/builder/types";
import { weaverConfig } from "@/domain/config/weaver-config";
import type { RoomSnapshot } from "@/lib/room/types";
import {
  buildSwitchTimeline,
  interestForPack,
} from "@/lib/switch-requests/model";
import { BuilderStudio } from "./builder/BuilderStudio";
import { CalendarGrid } from "./CalendarGrid";
import { DemoControlDrawer } from "./DemoControlDrawer";
import { GalaxyHome } from "./GalaxyHome";
import { ForceSwitchModal, SwitchApprovalModal } from "./SwitchApprovalModal";

export function RoomStage({ initialRoom }: { initialRoom: RoomSnapshot }) {
  const [room, setRoom] = useState<RoomSnapshot>(initialRoom);
  const [face, setFace] = useState<"galaxy" | "calendar" | "builder">("galaxy");
  const [lastFlipFace, setLastFlipFace] = useState<"galaxy" | "calendar">("galaxy");
  const [selectedDirectiveId, setSelectedDirectiveId] = useState<string | null>(null);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const [creditMultiplier, setCreditMultiplier] = useState(1);
  const [openSwitchStudentId, setOpenSwitchStudentId] = useState<string | null>(null);
  const [forceStudentId, setForceStudentId] = useState<string | null>(null);
  const [switchBusy, setSwitchBusy] = useState(false);
  const mutationSeqRef = useRef(0);

  const openSwitchStudent = openSwitchStudentId
    ? room.students.find(
        (s) => s.id === openSwitchStudentId && s.switchRequest?.status === "pending",
      ) ?? null
    : null;
  const forceStudent = forceStudentId
    ? room.students.find((s) => s.id === forceStudentId) ?? null
    : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "g") {
        setLastFlipFace("galaxy");
        setFace("galaxy");
      }
      if (k === "c") {
        setLastFlipFace("calendar");
        setFace("calendar");
      }
      if (k === "b") {
        setFace("builder");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    let lastRefreshAt = 0;

    const refreshRoom = async () => {
      const now = Date.now();
      if (inFlight || now - lastRefreshAt < 250) return;
      inFlight = true;
      lastRefreshAt = now;
      const seqAtStart = mutationSeqRef.current;
      try {
        const res = await fetch("/api/room", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const fresh = (await res.json()) as RoomSnapshot;
        if (!cancelled && seqAtStart === mutationSeqRef.current) {
          setRoom(fresh);
        }
      } catch {
        // Ignore transient background refresh failures.
      } finally {
        inFlight = false;
      }
    };

    const onFocus = () => {
      void refreshRoom();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refreshRoom();
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshRoom();
      }
    }, weaverConfig.alerts.latencyTargetMs);

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const handleMoveStudent = async (
    studentId: string,
    toPackId: string,
    expectedVersion: number,
  ) => {
    mutationSeqRef.current += 1;
    setConflictMsg(null);
    const prev = room;
    setRoom((cur) => ({
      ...cur,
      students: cur.students.map((s) =>
        s.id === studentId ? { ...s, packId: toPackId } : s,
      ),
    }));

    try {
      const res = await fetch("/api/room/move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, toPackId, expectedVersion }),
      });

      if (res.status === 409) {
        setConflictMsg("Group changed in another tab — refreshed latest room state.");
        const fresh = await fetch("/api/room");
        if (fresh.ok) {
          setRoom((await fresh.json()) as RoomSnapshot);
        } else {
          setRoom(prev);
        }
        return;
      }

      if (!res.ok) {
        setRoom(prev);
        return;
      }

      const data = (await res.json()) as { version: number };
      setRoom((cur) => ({
        ...cur,
        students: cur.students.map((s) =>
          s.id === studentId ? { ...s, version: data.version } : s,
        ),
      }));
    } catch {
      setRoom(prev);
    }
  };

  const handleDecideSwitch = async (
    requestId: string,
    studentId: string,
    decision: "approved" | "denied",
  ) => {
    if (switchBusy) return;
    mutationSeqRef.current += 1;
    setSwitchBusy(true);
    try {
      const res = await fetch(
        `/api/room/switch-requests/${encodeURIComponent(requestId)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision }),
        },
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        request?: NonNullable<(typeof room.students)[number]["switchRequest"]>;
      };
      setRoom((cur) => {
        const stu = cur.students.find((s) => s.id === studentId);
        const addedEntries =
          decision === "approved" && data.request && stu
            ? buildSwitchTimeline([data.request], { [stu.id]: stu.firstName })
            : [];
        return {
          ...cur,
          students: cur.students.map((s) => {
            if (s.id !== studentId) return s;
            return {
              ...s,
              switchRequest: decision === "approved" ? (data.request ?? null) : null,
            };
          }),
          switchTimeline: [...addedEntries, ...(cur.switchTimeline ?? [])],
        };
      });
      setOpenSwitchStudentId(null);
    } finally {
      setSwitchBusy(false);
    }
  };

  const handleForceSwitch = async (studentId: string) => {
    if (switchBusy) return;
    mutationSeqRef.current += 1;
    setSwitchBusy(true);
    try {
      const res = await fetch("/api/room/switch-requests/force", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        request?: NonNullable<(typeof room.students)[number]["switchRequest"]>;
      };
      setRoom((cur) => {
        const stu = cur.students.find((s) => s.id === studentId);
        const addedEntries =
          data.request && stu
            ? buildSwitchTimeline([data.request], { [stu.id]: stu.firstName })
            : [];
        return {
          ...cur,
          students: cur.students.map((s) =>
            s.id === studentId ? { ...s, switchRequest: data.request ?? null } : s,
          ),
          switchTimeline: [...addedEntries, ...(cur.switchTimeline ?? [])],
        };
      });
      setForceStudentId(null);
    } finally {
      setSwitchBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05070e] text-[#f6f1ea]">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-[#0a0e1a]/80 px-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="text-[15px] font-bold tracking-tight">Weavr</span>
          <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-medium text-slate-200">
            {room.className}
          </span>
        </div>

        <nav
          className="flex gap-1 rounded-full bg-white/5 p-1"
          aria-label="Room view"
        >
          <button
            type="button"
            data-testid="tab-galaxy"
            aria-pressed={face === "galaxy"}
            onClick={() => {
              setLastFlipFace("galaxy");
              setFace("galaxy");
            }}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              face === "galaxy" ? "bg-white text-black" : "text-[#8892b0]"
            }`}
          >
            Galaxy G
          </button>
          <button
            type="button"
            data-testid="tab-calendar"
            aria-pressed={face === "calendar"}
            onClick={() => {
              setLastFlipFace("calendar");
              setFace("calendar");
            }}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              face === "calendar" ? "bg-white text-black" : "text-[#8892b0]"
            }`}
          >
            Calendar C
          </button>
          <button
            type="button"
            data-testid="tab-builder"
            aria-pressed={face === "builder"}
            onClick={() => setFace("builder")}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
              face === "builder" ? "bg-white text-black" : "text-[#8892b0]"
            }`}
          >
            <span>Builder B</span>
            {(room.builderDirectives?.filter((d) => d.status === "active").length ?? 0) > 0 && (
              <span
                className={`rounded-full px-1.5 py-0 text-[10px] font-bold ${
                  face === "builder"
                    ? "bg-black/15 text-black"
                    : "bg-white/10 text-[#cbd5e1]"
                }`}
              >
                {room.builderDirectives?.filter((d) => d.status === "active").length}/
                {MAX_ACTIVE_BUILDER_DIRECTIVES}
              </span>
            )}
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            data-testid="demo-settings-btn"
            onClick={() => setDemoOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#58b6fa]" />
            <span>
              {room.demoProfile === "interactive_onboarding"
                ? "Demo: Onboarding"
                : "Demo: Sales"}
            </span>
          </button>
          <span className="text-xs text-[#8892b0]">Grade {room.grade}</span>
        </div>
      </header>

      <DemoControlDrawer
        room={room}
        open={demoOpen}
        face={face}
        creditMultiplier={creditMultiplier}
        onClose={() => setDemoOpen(false)}
        onRoomUpdated={setRoom}
        onFaceChange={(nextFace) => {
          if (nextFace === "galaxy" || nextFace === "calendar") {
            setLastFlipFace(nextFace);
          }
          setFace(nextFace);
        }}
        onCreditMultiplierChange={setCreditMultiplier}
      />

      {conflictMsg && (
        <div
          role="status"
          className="flex items-center justify-between border-b border-amber-400/30 bg-amber-500/10 px-6 py-2 text-xs text-amber-200"
        >
          <span>{conflictMsg}</span>
          <button
            type="button"
            onClick={() => setConflictMsg(null)}
            className="underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {face === "builder" ? (
        <main
          id="room-stage"
          data-testid="builder-studio"
          className="min-h-[calc(100dvh-56px)]"
        >
          <BuilderStudio
            directives={room.builderDirectives ?? []}
            packs={room.packs}
            students={room.students}
            selectedDirectiveId={selectedDirectiveId}
            onSelectDirectiveId={setSelectedDirectiveId}
            onDirectivesChanged={(next) =>
              setRoom((cur) => ({ ...cur, builderDirectives: next }))
            }
          />
        </main>
      ) : (
        <main
          id="room-stage"
          data-testid="room-flip-scene"
          data-face={lastFlipFace}
          className="wv-flip-scene"
        >
          <div className="wv-flip-card">
            <div
              className="wv-flip-face wv-flip-face--front"
              aria-hidden={face !== "galaxy"}
            >
              <GalaxyHome
                packs={room.packs}
                students={room.students}
                switchTimeline={room.switchTimeline ?? []}
                paused={face !== "galaxy"}
                switchModalOpen={Boolean(openSwitchStudent || forceStudent)}
                onMoveStudent={handleMoveStudent}
                onOpenSwitchRequest={(stu) => setOpenSwitchStudentId(stu.id)}
                onOpenForceSwitch={(stu) => setForceStudentId(stu.id)}
              />
            </div>

            <div
              className="wv-flip-face wv-flip-face--back"
              aria-hidden={face !== "calendar"}
            >
              <CalendarGrid
                students={room.students}
                blocks={room.blocks}
                sessions={room.sessions}
                builderDirectives={room.builderDirectives ?? []}
                creditMultiplier={creditMultiplier}
                active={face === "calendar"}
                onOpenBuilderDirective={(directiveId) => {
                  setSelectedDirectiveId(directiveId);
                  setFace("builder");
                }}
              />
            </div>
          </div>
        </main>
      )}

      <SwitchApprovalModal
        open={Boolean(openSwitchStudent?.switchRequest)}
        studentFirstName={openSwitchStudent?.firstName ?? ""}
        currentLabel={
          openSwitchStudent
            ? interestForPack(openSwitchStudent.packId).label
            : ""
        }
        requestedLabel={
          openSwitchStudent?.switchRequest?.toPackId
            ? interestForPack(openSwitchStudent.switchRequest.toPackId).label
            : ""
        }
        busy={switchBusy}
        onApprove={() => {
          if (openSwitchStudent?.switchRequest) {
            void handleDecideSwitch(
              openSwitchStudent.switchRequest.id,
              openSwitchStudent.id,
              "approved",
            );
          }
        }}
        onDeny={() => {
          if (openSwitchStudent?.switchRequest) {
            void handleDecideSwitch(
              openSwitchStudent.switchRequest.id,
              openSwitchStudent.id,
              "denied",
            );
          }
        }}
        onClose={() => setOpenSwitchStudentId(null)}
      />

      <ForceSwitchModal
        open={Boolean(forceStudent)}
        studentFirstName={forceStudent?.firstName ?? ""}
        currentLabel={
          forceStudent ? interestForPack(forceStudent.packId).label : ""
        }
        busy={switchBusy}
        onConfirm={() => {
          if (forceStudent) {
            void handleForceSwitch(forceStudent.id);
          }
        }}
        onCancel={() => setForceStudentId(null)}
      />
    </div>
  );
}
