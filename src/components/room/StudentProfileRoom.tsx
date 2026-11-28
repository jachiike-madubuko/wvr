"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { StudentAvatarHalo } from "@/components/avatars/StudentAvatar";
import { weaverConfig } from "@/domain/config/weaver-config";
import { PACK_COLORS } from "@/lib/room/types";
import { interestForPack } from "@/lib/switch-requests/model";
import {
  buildMasteryNodes,
  type ActionThreadRecord,
  type CheckInPoint,
  type MasteryFilter,
  type MasteryNode,
  type MasteryZoom,
  type StudentProfileSnapshot,
} from "@/lib/students/model";
import { CheckInTrend } from "./profile/CheckInTrend";
import { MasteryChart } from "./profile/MasteryChart";
import { ProfileDrawer } from "./profile/ProfileDrawer";
import { WeaverWheelPanel } from "./profile/WeaverWheelPanel";

function useLiveProfile(initial: StudentProfileSnapshot): StudentProfileSnapshot {
  const [profile, setProfile] = useState<StudentProfileSnapshot>(initial);

  useEffect(() => {
    setProfile(initial);
  }, [initial]);

  useEffect(() => {
    let cancelled = false;
    let inFlight = false;

    const refresh = async () => {
      if (document.visibilityState !== "visible" || inFlight) return;
      inFlight = true;
      try {
        const res = await fetch(`/api/students/${initial.studentId}`, {
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const fresh = (await res.json()) as StudentProfileSnapshot;
        if (!cancelled) setProfile(fresh);
      } catch {
        // Ignore transient background refresh failures.
      } finally {
        inFlight = false;
      }
    };

    const id = window.setInterval(
      () => void refresh(),
      weaverConfig.alerts.latencyTargetMs,
    );
    const onFocus = () => void refresh();
    const onVis = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [initial.studentId]);

  return profile;
}

export function StudentProfileRoom({
  initialProfile,
  initialAlertEventId = null,
}: {
  initialProfile: StudentProfileSnapshot;
  initialAlertEventId?: string | null;
}) {
  const profile = useLiveProfile(initialProfile);
  const [selThread, setSelThread] = useState<ActionThreadRecord | null>(
    initialProfile.selThread,
  );
  const [ivThread, setIvThread] = useState<ActionThreadRecord | null>(
    initialProfile.ivThread,
  );
  const [drawerMode, setDrawerMode] = useState<"sel" | "iv" | null>(null);
  const [selectedCheckIn, setSelectedCheckIn] = useState<CheckInPoint | null>(null);
  const [selectedNode, setSelectedNode] = useState<MasteryNode | null>(null);
  const [zoom, setZoom] = useState<MasteryZoom>("day");
  const [filter, setFilter] = useState<MasteryFilter>("both");
  const [wheelDirty, setWheelDirty] = useState(false);

  const confirmLeaveIfDirty = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (wheelDirty && !window.confirm("Discard unsaved changes?")) {
      e.preventDefault();
    }
  };

  const flaggedNode = useMemo(() => {
    if (!initialAlertEventId) return null;
    const dayNodes = buildMasteryNodes(profile.events, "day", "both");
    return dayNodes.find((n) => n.id === initialAlertEventId) ?? null;
  }, [initialAlertEventId, profile.events]);

  useEffect(() => {
    if (flaggedNode && !selectedNode) {
      setSelectedNode(flaggedNode);
    }
  }, [flaggedNode, selectedNode]);

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-3 py-6 text-[#f6f1ea] sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-4">
          <StudentAvatarHalo
            seed={profile.studentId}
            equipped={profile.equipped}
            ringColor={PACK_COLORS[profile.packId] ?? "#38bdf8"}
            size="md"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8892b0]">
                {profile.className} · {profile.packLabel}
              </p>
              {profile.switchRequest?.status === "pending" && (
                <span
                  data-testid="profile-switch-status"
                  className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200"
                >
                  Switch to {interestForPack(profile.switchRequest.toPackId).label} pending
                </span>
              )}
              {profile.switchRequest?.status === "approved" && (
                <span
                  data-testid="profile-switch-status"
                  className="rounded-full border border-[#58b6fa]/40 bg-[#58b6fa]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#93c5fd]"
                >
                  Moving to {interestForPack(profile.switchRequest.toPackId).label} at boundary
                </span>
              )}
            </div>
            <h1
              className="text-3xl font-bold"
              style={{ fontFamily: "var(--font-serif-display)" }}
            >
              {profile.firstName}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={`/s/${profile.currentPathToken}?student=${profile.studentId}`}
            data-testid="view-current-blocks"
            onClick={confirmLeaveIfDirty}
            className="inline-flex min-h-11 items-center rounded-full bg-[#58b6fa] px-4 py-2 text-xs font-bold text-black hover:opacity-90"
          >
            View Current Blocks ↗
          </Link>
          <Link
            href="/"
            onClick={confirmLeaveIfDirty}
            className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#f6f1ea] hover:bg-white/10"
          >
            ← Room
          </Link>
        </div>
      </header>

      <section className="rounded-[24px] border border-white/10 bg-[#111728] p-4 sm:p-6">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8892b0]">
          SEL · Social-Emotional Learning
        </p>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1.2fr)]">
          <WeaverWheelPanel
            studentId={profile.studentId}
            initialWheel={profile.wheel}
            onDirtyChange={setWheelDirty}
          />
          <div className="hidden bg-white/10 lg:block" aria-hidden="true" />
          <CheckInTrend
            checkins={profile.checkins}
            selectedId={selectedCheckIn?.id ?? null}
            onSelect={(pt) => {
              setSelectedCheckIn(pt);
              setDrawerMode("sel");
            }}
          />
        </div>
      </section>

      <section className="rounded-[24px] border border-white/10 bg-[#111728] p-6">
        {flaggedNode && flaggedNode.kind === "struggle" && (
          <div
            data-testid="flagged-alert-banner"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f87171]/40 bg-[#f87171]/10 px-4 py-3"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#fca5a5]">
                Flagged Struggle · {flaggedNode.label}
              </p>
              <p className="mt-0.5 text-xs text-[#f6f1ea]">
                {flaggedNode.attempts} tries · {flaggedNode.durationSec}s
                {flaggedNode.misconception ? ` · ${flaggedNode.misconception}` : ""}
              </p>
            </div>
            <button
              type="button"
              data-testid="start-intervention-btn"
              onClick={() => {
                setSelectedNode(flaggedNode);
                setDrawerMode("iv");
              }}
              className="rounded-full bg-[#f87171] px-4 py-1.5 text-xs font-bold text-[#05070e] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              Start intervention
            </button>
          </div>
        )}

        {flaggedNode && flaggedNode.kind === "strength" && (
          <div
            data-testid="fast-student-banner"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#58b6fa]/40 bg-[#58b6fa]/10 px-4 py-3"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#93c5fd]">
                Ready for more · {flaggedNode.label}
              </p>
              <p className="mt-0.5 text-xs text-[#f6f1ea]">
                Completed recent blocks quickly on the first try ({flaggedNode.durationSec}s). Informational notice only — no intervention drafted.
              </p>
            </div>
          </div>
        )}

        <MasteryChart
          events={profile.events}
          zoom={zoom}
          filter={filter}
          flaggedNodeId={flaggedNode?.id ?? null}
          onZoom={setZoom}
          onFilter={setFilter}
          onSelectNode={(node) => {
            setSelectedNode(node);
            setDrawerMode("iv");
          }}
        />
      </section>

      <ProfileDrawer
        mode={drawerMode}
        studentId={profile.studentId}
        firstName={profile.firstName}
        selectedCheckIn={selectedCheckIn}
        selectedNode={selectedNode}
        selThread={selThread}
        ivThread={ivThread}
        onClose={() => setDrawerMode(null)}
        onThreadUpdated={(thread) => {
          if (thread.kind === "sel") setSelThread(thread);
          else setIvThread(thread);
        }}
      />
    </main>
  );
}
