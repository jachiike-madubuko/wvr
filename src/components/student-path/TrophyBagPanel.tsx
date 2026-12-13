"use client";

import { useMemo } from "react";
import { CollectibleIcon } from "@/components/avatars/CollectibleSvg";
import { StudentAvatarRig } from "@/components/avatars/StudentAvatar";
import {
  CHIP_BG,
  SLOT_LABEL,
  SLOTS,
  type StudentCollectibleRecord,
  buildTrophyBagTiles,
  loadoutFromCollectibles,
  slotCountLabel,
} from "@/lib/collectibles/catalog";
import { PACK_COLORS } from "@/lib/room/types";
import {
  CREDIT_TARGET_FIXTURE,
  type PackId,
  type StudentSwitchState,
  denyCopyForPack,
  interestForPack,
  switchOptionsForStudent,
} from "@/lib/switch-requests/model";

type ControlMode =
  | "locked"
  | "ready"
  | "pending"
  | "approved"
  | "force_coming"
  | "awaiting_pick";

function resolveControlMode(
  credits: number,
  target: number,
  switchState: StudentSwitchState,
): ControlMode {
  const active = switchState.active;
  if (active) {
    if (active.kind === "teacher_force") {
      return active.status === "awaiting_pick" ? "awaiting_pick" : "force_coming";
    }
    if (active.status === "approved") return "approved";
    if (active.status === "pending") return "pending";
  }
  return credits >= target ? "ready" : "locked";
}

export function RequestControl({
  packId,
  topInterests,
  credits = 4,
  creditTarget = CREDIT_TARGET_FIXTURE,
  switchState,
  selectedPickId = null,
  appliedNotice = null,
  submitting,
  error,
  onAsk,
  onSelectPick,
  onConfirmPick,
  onCancelPick,
}: {
  packId: string;
  topInterests?: PackId[];
  credits?: number;
  creditTarget?: number;
  switchState: StudentSwitchState;
  selectedPickId?: PackId | null;
  appliedNotice?: string | null;
  submitting: boolean;
  error?: string | null;
  onAsk: (toPackId: PackId) => void;
  onSelectPick?: (toPackId: PackId) => void;
  onConfirmPick?: (toPackId: PackId) => void;
  onCancelPick?: () => void;
}) {
  const current = interestForPack(packId);
  const { eligible } = switchOptionsForStudent(packId, topInterests);
  const active = switchState.active;
  const denied = !active ? switchState.lastDenied : null;
  const mode = resolveControlMode(credits, creditTarget, switchState);
  const selectedDest = selectedPickId ? interestForPack(selectedPickId) : null;

  return (
    <section
      aria-label={mode === "awaiting_pick" ? "Pick your next interest" : "Your top five"}
      data-testid="switch-request-card"
      className="flex flex-col justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#121622] p-3.5"
    >
      {/* Header row with condensed inline credit bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          data-testid="top-five-heading"
          className="text-sm font-bold text-[#f6f1ea]"
        >
          {mode === "awaiting_pick" ? "Pick your next interest" : "Your top five"}
        </h2>

        <div
          data-testid="credit-bar-inline"
          aria-label="Credit progress (fixture amount)"
          className="flex items-center gap-2 rounded-full border border-white/10 bg-[#0b0f1a] px-2.5 py-1 text-[11px] text-[#cbd5e1]"
        >
          <span className="font-bold text-[#f6f1ea]">
            {credits} of {creditTarget} credits
          </span>
          <progress
            max={creditTarget}
            value={Math.min(credits, creditTarget)}
            className="wv-credit-progress h-1.5 w-14 overflow-hidden rounded-full"
          />
          <span
            data-testid="credit-fixture-cue"
            className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#94a3b8]"
          >
            Fixture
          </span>
        </div>
      </div>

      {/* 3+2 top-five grid: Current flat card + 4 destination cards */}
      <div data-testid="ask-switch-grid" className="grid grid-cols-3 gap-2">
        <div
          data-testid="top5-current-card"
          className="flex min-h-[58px] flex-col justify-between rounded-xl border border-[#58b6fa]/45 bg-[#0d1220] px-2.5 py-2"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="truncate text-xs font-bold text-[#f6f1ea]">
              {current.label}
            </span>
            <span className="shrink-0 rounded-full bg-[#58b6fa]/20 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#93c5fd]">
              Current
            </span>
          </div>
          <span
            data-testid="todays-work-line"
            className="truncate text-[10px] font-medium text-[#94a3b8]"
          >
            Today&apos;s work: {current.label} packet
          </span>
        </div>

        {eligible.map((destId) => {
          const dest = interestForPack(destId);

          if (mode === "ready") {
            return (
              <button
                key={dest.id}
                type="button"
                data-testid={`ask-switch-${dest.id}`}
                data-ask-switch-pack={dest.id}
                disabled={submitting}
                onClick={() => onAsk(dest.id)}
                aria-label={`Ask to switch to ${dest.label}`}
                className={`${dest.skinClass} flex min-h-[58px] w-full cursor-pointer items-center justify-center rounded-xl border border-white/25 px-2 py-1.5 shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <span
                  data-testid={`ask-switch-chip-${dest.id}`}
                  style={{
                    display: "inline-block",
                    background: CHIP_BG,
                    color: "#ffffff",
                    fontWeight: 700,
                    padding: "4px 8px",
                    borderRadius: 7,
                  }}
                  className="text-center text-[11px] leading-tight"
                >
                  {submitting ? "Sending..." : `Ask to switch to ${dest.label}`}
                </span>
              </button>
            );
          }

          if (mode === "awaiting_pick") {
            const isSelected = selectedPickId === dest.id;
            return (
              <button
                key={dest.id}
                type="button"
                data-testid={`pick-switch-${dest.id}`}
                data-pick-switch-pack={dest.id}
                aria-pressed={isSelected}
                disabled={submitting}
                onClick={() => onSelectPick?.(dest.id)}
                className={`${dest.skinClass} flex min-h-[58px] w-full cursor-pointer items-center justify-center rounded-xl px-2 py-1.5 shadow-sm transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isSelected
                    ? "border-2 border-[#48e29a] ring-2 ring-[#48e29a]/60"
                    : "border border-white/25"
                }`}
              >
                <span
                  data-testid={`pick-switch-chip-${dest.id}`}
                  style={{
                    display: "inline-block",
                    background: CHIP_BG,
                    color: "#ffffff",
                    fontWeight: 700,
                    padding: "4px 8px",
                    borderRadius: 7,
                  }}
                  className="text-center text-[11px] leading-tight"
                >
                  {dest.label}
                </span>
              </button>
            );
          }

          if (mode === "locked") {
            return (
              <div
                key={dest.id}
                data-testid={`locked-switch-${dest.id}`}
                aria-disabled="true"
                className="wv-card-locked flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-center"
              >
                <span
                  data-testid={`locked-switch-chip-${dest.id}`}
                  style={{ background: "#0b0f1a", color: "#e2e8f0" }}
                  className="rounded-md px-2 py-0.5 text-[11px] font-bold leading-tight"
                >
                  {dest.label}
                </span>
                <span className="text-[10px] font-semibold text-[#cbd5e1]">
                  Locked · credits
                </span>
              </div>
            );
          }

          const isPendingTarget =
            mode === "pending" && active?.toPackId === dest.id;
          const isApprovedTarget =
            mode === "approved" && active?.toPackId === dest.id;

          return (
            <div
              key={dest.id}
              data-testid={`flat-switch-${dest.id}`}
              aria-disabled="true"
              className={`flex min-h-[58px] flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-1.5 text-center ${
                isPendingTarget
                  ? "border-amber-300/35 bg-amber-500/10"
                  : isApprovedTarget
                    ? "border-[#58b6fa]/35 bg-[#58b6fa]/10"
                    : "border-white/10 bg-[#0b0f1a]"
              }`}
            >
              <span className="text-[11px] font-bold text-[#e2e8f0]">
                {dest.label}
              </span>
              {isPendingTarget && (
                <span className="text-[10px] font-semibold text-amber-200">
                  Requested
                </span>
              )}
              {isApprovedTarget && (
                <span className="text-[10px] font-semibold text-[#93c5fd]">
                  Approved · starts later
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Single compact status / pick action row */}
      <div className="flex min-h-[26px] flex-wrap items-center justify-between gap-2 text-xs">
        {mode === "awaiting_pick" ? (
          <>
            <span className="text-[11px] text-[#cbd5e1]">
              {selectedDest
                ? `Selected: ${selectedDest.label}`
                : "Choose your next interest"}{" "}
              ·{" "}
              <span className="text-[#94a3b8]">
                Fixture: other four (Stay open)
              </span>
            </span>
            {selectedDest && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="force-pick-cancel"
                  disabled={submitting}
                  onClick={() => onCancelPick?.()}
                  className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-[#cbd5e1] hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  data-testid="force-pick-confirm"
                  disabled={submitting}
                  onClick={() => onConfirmPick?.(selectedDest.id)}
                  className="rounded-lg bg-[#48e29a] px-2.5 py-1 text-[11px] font-bold text-[#05070e] hover:opacity-90 disabled:opacity-50"
                >
                  {submitting ? "Saving..." : `Confirm ${selectedDest.label}`}
                </button>
              </div>
            )}
          </>
        ) : mode === "pending" && active?.toPackId ? (
          <div
            data-testid="switch-state-pending"
            role="status"
            aria-disabled="true"
            className="w-full rounded-xl border border-amber-300/30 bg-amber-500/10 px-3 py-1.5 text-[11px] font-semibold text-amber-200"
          >
            Request sent · waiting — {interestForPack(active.toPackId).label} starts after approval at the boundary.
          </div>
        ) : mode === "approved" && active?.toPackId ? (
          <div
            data-testid="switch-state-approved"
            role="status"
            aria-disabled="true"
            className="w-full rounded-xl border border-[#58b6fa]/30 bg-[#58b6fa]/10 px-3 py-1.5 text-[11px] font-semibold text-[#93c5fd]"
          >
            Approved, not applied yet — {interestForPack(active.toPackId).label} starts at the boundary.
          </div>
        ) : mode === "force_coming" ? (
          <div
            data-testid="switch-state-force-coming"
            role="status"
            aria-disabled="true"
            className="w-full rounded-xl border border-amber-300/30 bg-amber-500/10 px-3 py-1.5 text-[11px] font-semibold text-amber-200"
          >
            Switch scheduled by teacher — you will pick your next interest at the boundary.
          </div>
        ) : denied ? (
          <p
            data-testid="switch-state-denied"
            role="status"
            className="text-[11px] font-medium text-[#93c5fd]"
          >
            {denyCopyForPack(packId)}
          </p>
        ) : appliedNotice ? (
          <p
            data-testid="switch-state-applied"
            role="status"
            className="text-[11px] font-medium text-[#6ee7b7]"
          >
            Switched to {appliedNotice}. Fixture: credits carried over.
          </p>
        ) : mode === "locked" ? (
          <p
            data-testid="switch-state-locked"
            role="status"
            className="text-[11px] font-medium text-[#94a3b8]"
          >
            Need {Math.max(0, creditTarget - credits)} more credits to ask for a switch.
          </p>
        ) : null}

        {error && (
          <p role="alert" className="text-[11px] font-semibold text-[#fca5a5]">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}

export function TrophyBagPanel({
  studentId,
  firstName,
  packId,
  topInterests,
  credits = 4,
  creditTarget = CREDIT_TARGET_FIXTURE,
  records,
  switchState,
  selectedPickId = null,
  appliedNotice = null,
  submittingSwitch,
  switchError,
  onAskSwitch,
  onSelectPick,
  onConfirmPick,
  onCancelPick,
}: {
  studentId: string;
  firstName: string;
  packId: string;
  topInterests?: PackId[];
  credits?: number;
  creditTarget?: number;
  records: StudentCollectibleRecord[];
  switchState: StudentSwitchState;
  selectedPickId?: PackId | null;
  appliedNotice?: string | null;
  submittingSwitch: boolean;
  switchError?: string | null;
  onAskSwitch: (toPackId: PackId) => void;
  onSelectPick?: (toPackId: PackId) => void;
  onConfirmPick?: (toPackId: PackId) => void;
  onCancelPick?: () => void;
}) {
  const loadout = useMemo(() => loadoutFromCollectibles(records), [records]);
  const tiles = useMemo(() => buildTrophyBagTiles(records), [records]);
  const ringColor = PACK_COLORS[packId] ?? "#38bdf8";

  return (
    <div className="flex flex-col gap-3.5">
      {/* Above-the-fold hero: Your top five + Avatar */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.6fr_0.8fr]">
        <RequestControl
          packId={packId}
          topInterests={topInterests}
          credits={credits}
          creditTarget={creditTarget}
          switchState={switchState}
          selectedPickId={selectedPickId}
          appliedNotice={appliedNotice}
          submitting={submittingSwitch}
          error={switchError}
          onAsk={onAskSwitch}
          onSelectPick={onSelectPick}
          onConfirmPick={onConfirmPick}
          onCancelPick={onCancelPick}
        />

        <section
          aria-label="Avatar preview"
          data-testid="avatar-wear-now"
          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#121622] p-3.5"
        >
          <StudentAvatarRig
            seed={studentId}
            equipped={loadout}
            ringColor={ringColor}
          />
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#58b6fa]">
              Avatar · what you wear now
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-[#f6f1ea]">
              {firstName}
            </h2>
            <p className="mt-0.5 text-xs text-[#8892b0]">
              {Object.keys(loadout).length}/5 equipped · {records.length} owned
            </p>
          </div>
        </section>
      </div>

      {/* Slot-grouped read-only Trophy Bag */}
      <section
        aria-label="Trophy Bag"
        data-testid="trophy-bag-grid"
        className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#121622] p-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
          <h2 className="text-sm font-bold text-[#f6f1ea]">Trophy Bag</h2>
          <p className="text-xs font-medium text-[#cbd5e1]">
            Only one per slot is equipped at a time.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {SLOTS.map((slot) => {
            const inSlot = tiles.filter((t) => t.slot === slot);
            const owned = inSlot.filter((t) => t.status !== "locked").length;
            const equipped = inSlot.filter(
              (t) => t.status === "equipped",
            ).length;

            return (
              <section key={slot} aria-labelledby={`slot-${slot}`}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <h3
                    id={`slot-${slot}`}
                    className="text-xs font-bold tracking-wide text-[#cbd5e1]"
                  >
                    {SLOT_LABEL[slot]}
                  </h3>
                  <span className="text-[11px] font-medium text-[#8892b0]">
                    {slotCountLabel(owned, equipped)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {inSlot.map((tile) => {
                    const isEquipped = tile.status === "equipped";
                    const isOwned = tile.status === "owned";
                    return (
                      <div
                        key={tile.key}
                        data-status={tile.status}
                        data-tile-key={tile.key}
                        className={`flex cursor-default items-start gap-2.5 rounded-xl p-2.5 ${
                          isEquipped
                            ? "border-2 border-[#58b6fa] bg-[#58b6fa]/12"
                            : isOwned
                              ? "border border-white/15 bg-[#0d1019]"
                              : "border border-dashed border-white/10 bg-[#0a0d14] opacity-65"
                        }`}
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#080b12]">
                          <CollectibleIcon
                            itemId={tile.catalogId}
                            variant={tile.variant}
                            locked={!isEquipped && !isOwned}
                            className="h-7 w-7"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <p className="truncate text-xs font-bold text-[#f6f1ea]">
                              {tile.title}
                            </p>
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                                isEquipped
                                  ? "bg-[#58b6fa] text-[#05070e]"
                                  : isOwned
                                    ? "bg-white/10 text-[#cbd5e1]"
                                    : "bg-white/5 text-[#8892b0]"
                              }`}
                            >
                              {isEquipped
                                ? "Equipped"
                                : isOwned
                                  ? "Owned"
                                  : "Locked"}
                            </span>
                          </div>

                          {tile.mnemonic && (
                            <p className="mt-0.5 text-[11px] leading-snug text-[#cbd5e1]">
                              {tile.mnemonic}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}
