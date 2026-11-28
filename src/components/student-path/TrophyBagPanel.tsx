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
  type PackId,
  type StudentSwitchState,
  interestForPack,
  switchOptionsForStudent,
} from "@/lib/switch-requests/model";

function StatePill({
  testId,
  children,
}: {
  testId: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled
      data-testid={testId}
      style={{ cursor: "default" }}
      className="inline-flex min-h-[52px] items-center justify-center whitespace-nowrap rounded-2xl border border-white/15 bg-[#1a2030] px-5 py-3 text-sm font-bold text-[#cbd5e1] opacity-90"
    >
      {children}
    </button>
  );
}

export function RequestControl({
  packId,
  topInterests,
  switchState,
  submitting,
  error,
  onAsk,
}: {
  packId: string;
  topInterests?: PackId[];
  switchState: StudentSwitchState;
  submitting: boolean;
  error?: string | null;
  onAsk: (toPackId: PackId) => void;
}) {
  const current = interestForPack(packId);
  const { eligible, excluded } = switchOptionsForStudent(packId, topInterests);
  const active = switchState.active;
  const denied = !active ? switchState.lastDenied : null;

  return (
    <div
      data-testid="switch-request-card"
      className="flex flex-col justify-between gap-3 rounded-[24px] border border-white/10 bg-[#121622] p-5"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#58b6fa]">
            Current interest · {current.label}
          </span>
          <span
            data-testid="todays-work-line"
            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-[#cbd5e1]"
          >
            Today&apos;s work: {current.label} packet
          </span>
        </div>

        <div className="mt-1 flex flex-col gap-2">
          {active?.status === "pending" ? (
            <StatePill testId="switch-state-pending">
              Request sent · waiting
            </StatePill>
          ) : active?.status === "approved" ? (
            <StatePill testId="switch-state-approved">
              Approved, not applied yet
            </StatePill>
          ) : (
            <div
              data-testid="ask-switch-grid"
              className="grid grid-cols-2 gap-2"
            >
              {eligible.map((destId) => {
                const dest = interestForPack(destId);
                return (
                  <button
                    key={dest.id}
                    type="button"
                    data-testid={`ask-switch-${dest.id}`}
                    data-ask-switch-pack={dest.id}
                    disabled={submitting}
                    onClick={() => onAsk(dest.id)}
                    aria-label={`Ask to move to ${dest.label}`}
                    className={`${dest.skinClass} flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-xl border border-white/25 px-2.5 py-2 shadow-md transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60`}
                  >
                    <span
                      data-testid={`ask-switch-chip-${dest.id}`}
                      style={{
                        display: "inline-block",
                        background: CHIP_BG,
                        color: "#ffffff",
                        fontWeight: 700,
                        padding: "5px 10px",
                        borderRadius: 8,
                      }}
                      className="text-xs leading-tight"
                    >
                      {submitting ? "Sending..." : `Move to ${dest.label}`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <p className="text-xs leading-relaxed text-[#cbd5e1]">
            {active?.status === "pending"
              ? `You stay on ${current.label} for now while your teacher reviews your request.`
              : active?.status === "approved"
                ? `Your teacher said yes to ${interestForPack(active.toPackId).label}. You stay on ${current.label} until the boundary applies.`
                : `Pick from your Top 5. You stay on ${current.label} for now. If your teacher says yes, the change does not happen right away.`}
          </p>

          <span role="status" aria-atomic="true" className="text-xs text-[#93c5fd]">
            {denied
              ? `Your teacher kept you on ${current.label} for now — you can ask again.`
              : active?.status === "pending"
                ? `Switch request to ${interestForPack(active.toPackId).label} is pending.`
                : active?.status === "approved"
                  ? `Switch to ${interestForPack(active.toPackId).label} is approved and scheduled.`
                  : ""}
          </span>

          {error && (
            <p role="alert" className="text-xs font-semibold text-[#fca5a5]">
              {error}
            </p>
          )}
        </div>
      </div>

      {excluded.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs text-[#8892b0]">
          <span>Outside Top 5:</span>
          <div className="flex flex-wrap gap-1.5">
            {excluded.map((outId) => {
              const out = interestForPack(outId);
              return (
                <button
                  key={out.id}
                  type="button"
                  disabled
                  data-testid={`outside-top5-${out.id}`}
                  data-outside-top5-pack={out.id}
                  className="cursor-not-allowed rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-semibold text-[#8892b0] opacity-60"
                >
                  {out.label} · Not in Top 5
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function TrophyBagPanel({
  studentId,
  firstName,
  packId,
  topInterests,
  records,
  switchState,
  submittingSwitch,
  switchError,
  onAskSwitch,
}: {
  studentId: string;
  firstName: string;
  packId: string;
  topInterests?: PackId[];
  records: StudentCollectibleRecord[];
  switchState: StudentSwitchState;
  submittingSwitch: boolean;
  switchError?: string | null;
  onAskSwitch: (toPackId: PackId) => void;
}) {
  const loadout = useMemo(() => loadoutFromCollectibles(records), [records]);
  const tiles = useMemo(() => buildTrophyBagTiles(records), [records]);
  const ringColor = PACK_COLORS[packId] ?? "#38bdf8";

  return (
    <div className="flex flex-col gap-5">
      {/* Above-the-fold hero: Request control + "Avatar · what you wear now" */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.2fr_1fr]">
        <RequestControl
          packId={packId}
          topInterests={topInterests}
          switchState={switchState}
          submitting={submittingSwitch}
          error={switchError}
          onAsk={onAskSwitch}
        />

        <section
          aria-label="Avatar preview"
          data-testid="avatar-wear-now"
          className="flex items-center gap-4 rounded-[24px] border border-white/10 bg-[#121622] p-5"
        >
          <StudentAvatarRig
            seed={studentId}
            equipped={loadout}
            ringColor={ringColor}
          />
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#58b6fa]">
              Avatar · what you wear now
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#f6f1ea]">
              {firstName}
            </h2>
            <p className="mt-1 text-xs text-[#8892b0]">
              {Object.keys(loadout).length} of 5 slots equipped ·{" "}
              {records.length} owned
            </p>
          </div>
        </section>
      </div>

      {/* Slot-grouped read-only Trophy Bag */}
      <section
        aria-label="Trophy Bag"
        data-testid="trophy-bag-grid"
        className="flex flex-col gap-4 rounded-[24px] border border-white/10 bg-[#121622] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <h2 className="text-base font-bold text-[#f6f1ea]">Trophy Bag</h2>
          <p className="text-xs font-medium text-[#cbd5e1]">
            You can own more than one item for a slot. Only one per slot is
            equipped at a time.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {SLOTS.map((slot) => {
            const inSlot = tiles.filter((t) => t.slot === slot);
            const owned = inSlot.filter((t) => t.status !== "locked").length;
            const equipped = inSlot.filter(
              (t) => t.status === "equipped",
            ).length;

            return (
              <section key={slot} aria-labelledby={`slot-${slot}`}>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <h3
                    id={`slot-${slot}`}
                    className="text-sm font-bold text-[#f6f1ea]"
                  >
                    {SLOT_LABEL[slot]}
                  </h3>
                  <span className="text-xs font-medium text-[#8892b0]">
                    {slotCountLabel(owned, equipped)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {inSlot.map((tile) => {
                    const isEquipped = tile.status === "equipped";
                    const isOwned = tile.status === "owned";
                    return (
                      <div
                        key={tile.key}
                        data-status={tile.status}
                        data-tile-key={tile.key}
                        className={`flex cursor-default items-start gap-3 rounded-2xl p-3.5 ${
                          isEquipped
                            ? "border-2 border-[#58b6fa] bg-[#58b6fa]/12"
                            : isOwned
                              ? "border border-white/15 bg-[#0d1019]"
                              : "border border-dashed border-white/10 bg-[#0a0d14] opacity-65"
                        }`}
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#080b12]">
                          <CollectibleIcon
                            itemId={tile.catalogId}
                            variant={tile.variant}
                            locked={!isEquipped && !isOwned}
                            className="h-9 w-9"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-bold text-[#f6f1ea]">
                              {tile.title}
                            </p>
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                isEquipped
                                  ? "bg-[#58b6fa] text-[#05070e]"
                                  : isOwned
                                    ? "bg-white/10 text-[#cbd5e1]"
                                    : "bg-white/5 text-[#8892b0]"
                              }`}
                            >
                              {isEquipped ? (
                                <>
                                  <svg
                                    viewBox="0 0 12 12"
                                    className="h-2.5 w-2.5"
                                    aria-hidden="true"
                                  >
                                    <path
                                      d="M2.5 6.2L5 8.7L9.5 3.5"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth={1.8}
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                  Equipped
                                </>
                              ) : isOwned ? (
                                "Owned"
                              ) : (
                                <>
                                  <svg
                                    viewBox="0 0 12 12"
                                    className="h-2.5 w-2.5"
                                    aria-hidden="true"
                                  >
                                    <rect
                                      x={2.5}
                                      y={5.5}
                                      width={7}
                                      height={5}
                                      rx={1}
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth={1.2}
                                    />
                                    <path
                                      d="M4 5.5V4a2 2 0 1 1 4 0v1.5"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth={1.2}
                                    />
                                  </svg>
                                  Locked
                                </>
                              )}
                            </span>
                          </div>

                          {tile.mnemonic && (
                            <p className="mt-1 text-xs leading-snug text-[#cbd5e1]">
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
