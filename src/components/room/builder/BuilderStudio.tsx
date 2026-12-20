"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BUILDER_PRESETS } from "@/domain/builder/presets";
import {
  BUILDER_SUBJECTS,
  CANONICAL_PACK_IDS,
  MAX_ACTIVE_BUILDER_DIRECTIVES,
  type BlendIntensity,
  type BuilderDirective,
  type BuilderDirectiveInput,
  type BuilderSubject,
  type DirectiveStatus,
} from "@/domain/builder/types";
import { buildAllPackPreviews } from "@/domain/builder/weave";
import { addDays, isoDate, mondayOf } from "@/lib/room/dates";
import { PACK_COLORS, type RoomPack, type RoomStudent } from "@/lib/room/types";
import { scanBuilderInputForPii } from "@/lib/security/pii";
import { adaptDeckForPack, buildMosaicDeck } from "@/lib/student-path/deck";
import type { PackId } from "@/lib/switch-requests/model";
import { BuilderPreview } from "./BuilderPreview";

const SUBJECT_LABELS: Record<BuilderSubject, string> = {
  math: "Math",
  ela: "ELA",
  science: "Science",
  social_studies: "Social Studies",
  art: "Art",
};

const STRENGTH_OPTIONS: ReadonlyArray<{
  id: BlendIntensity;
  label: string;
  hint: string;
}> = [
  { id: "subtle", label: "Light", hint: "Weaves into the opening hook only." },
  { id: "balanced", label: "Balanced", hint: "Weaves across lesson stops." },
  { id: "spotlight", label: "Spotlight +1", hint: "Adds a dedicated theme activity." },
];

function makeBlankDraft(canActivate: boolean): BuilderDirective {
  const mon = mondayOf(isoDate(new Date()));
  const fri = addDays(mon, 4);
  const first = BUILDER_PRESETS[0]!;
  return {
    id: `draft_${Date.now()}`,
    presetId: first.id,
    title: first.label,
    summary: "",
    keyFacts: [...first.defaultKeyFacts],
    vocab: [...first.defaultVocab],
    accentColor: first.accentColor,
    startDate: mon,
    endDate: fri,
    status: canActivate ? "active" : "scheduled",
    priority: 1,
    blendIntensity: "balanced",
    modalityTilt: "balanced",
    targetSubjects: [...first.defaultSubjects],
    targetPackIds: [...CANONICAL_PACK_IDS],
    packOverrides: {},
  };
}

function toPayloadInput(
  d: BuilderDirective,
  statusOverride?: DirectiveStatus,
): BuilderDirectiveInput {
  return {
    presetId: d.presetId,
    title: d.title,
    summary: d.summary,
    keyFacts: d.keyFacts,
    vocab: d.vocab,
    accentColor: d.accentColor,
    startDate: d.startDate,
    endDate: d.endDate,
    status: statusOverride ?? d.status,
    priority: d.priority,
    blendIntensity: d.blendIntensity,
    modalityTilt: "balanced",
    targetSubjects: d.targetSubjects,
    targetPackIds: d.targetPackIds,
    packOverrides: d.packOverrides,
  };
}

export function BuilderStudio({
  directives,
  packs,
  students,
  selectedDirectiveId,
  onSelectDirectiveId,
  onDirectivesChanged,
}: {
  directives: BuilderDirective[];
  packs: RoomPack[];
  students: RoomStudent[];
  selectedDirectiveId: string | null;
  onSelectDirectiveId: (id: string | null) => void;
  onDirectivesChanged: (next: BuilderDirective[]) => void;
}) {
  const [draft, setDraft] = useState<BuilderDirective | null>(null);
  const [selectedPackId, setSelectedPackId] = useState<PackId>("pack_space");
  const [showCustomDates, setShowCustomDates] = useState(false);
  const [showFineTune, setShowFineTune] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeDirectives = useMemo(
    () => directives.filter((d) => d.status === "active"),
    [directives],
  );

  useEffect(() => {
    if (draft?.id.startsWith("draft_") && selectedDirectiveId === draft.id) {
      return;
    }
    const target =
      (selectedDirectiveId
        ? directives.find((d) => d.id === selectedDirectiveId)
        : null) ??
      activeDirectives[0] ??
      directives[0] ??
      null;

    if (target) {
      setDraft(structuredClone(target));
      if (selectedDirectiveId !== target.id) {
        onSelectDirectiveId(target.id);
      }
    } else if (!draft) {
      const blank = makeBlankDraft(true);
      setDraft(blank);
      onSelectDirectiveId(blank.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDirectiveId, directives]);

  const studentFirstNames = useMemo(
    () => students.map((s) => s.firstName),
    [students],
  );

  const piiVerdict = useMemo(() => {
    if (!draft) return { verdict: "pass" as const };
    const chunks = [draft.title, draft.summary];
    for (const ov of Object.values(draft.packOverrides)) {
      if (!ov?.blockEdits) continue;
      for (const edit of Object.values(ov.blockEdits)) {
        if (edit.title) chunks.push(edit.title);
        if (edit.instr) chunks.push(edit.instr);
      }
    }
    return scanBuilderInputForPii(
      chunks.filter(Boolean).join("\n"),
      studentFirstNames,
    );
  }, [draft, studentFirstNames]);

  const previewDirectives = useMemo(() => {
    if (!draft) return directives;
    const previewDraft: BuilderDirective = { ...draft, status: "active" };
    const others = directives.filter(
      (d) => d.id !== draft.id && d.status === "active",
    );
    return [previewDraft, ...others];
  }, [draft, directives]);

  const baseDeckForPack = useMemo(() => {
    const baseSpace = buildMosaicDeck({ packId: "pack_space" });
    return (packId: PackId) =>
      adaptDeckForPack(baseSpace, packId, "Sunny and her sister on Station Luna");
  }, []);

  const previews = useMemo(
    () =>
      buildAllPackPreviews({
        directives: previewDirectives,
        baseDeckForPack,
      }),
    [previewDirectives, baseDeckForPack],
  );

  const today = isoDate(new Date());
  const thisMon = mondayOf(today);
  const thisFri = addDays(thisMon, 4);
  const nextMon = addDays(thisMon, 7);
  const nextFri = addDays(nextMon, 4);
  const monthStart = isoDate(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const monthEnd = isoDate(
    new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
  );

  const activeWindowKind = draft
    ? draft.startDate === thisMon && draft.endDate === thisFri
      ? "this_week"
      : draft.startDate === nextMon && draft.endDate === nextFri
        ? "next_week"
        : draft.startDate === monthStart && draft.endDate === monthEnd
          ? "month"
          : "custom"
    : "this_week";

  const isFutureSchedule = Boolean(
    draft && draft.startDate > today && draft.status !== "active",
  );
  const primaryStatus: DirectiveStatus = isFutureSchedule ? "scheduled" : "active";
  const primaryLabel = busy
    ? "Applying..."
    : isFutureSchedule
      ? "Schedule theme"
      : draft && !draft.id.startsWith("draft_") && draft.status === "active"
        ? "Save changes"
        : "Apply to this week";

  const handleApply = async () => {
    if (!draft || busy) return;
    if (piiVerdict.verdict === "block") {
      setErrorMsg(piiVerdict.message);
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    setToast(null);

    const isNew = draft.id.startsWith("draft_");
    const payload = toPayloadInput(draft, primaryStatus);

    try {
      const res = await fetch(
        isNew
          ? "/api/room/builder"
          : `/api/room/builder/${encodeURIComponent(draft.id)}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as {
        directive?: BuilderDirective;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.directive) {
        setErrorMsg(data.message ?? data.error ?? "Could not save theme.");
        return;
      }

      const saved = data.directive;
      const nextList = isNew
        ? [saved, ...directives]
        : directives.map((d) => (d.id === saved.id ? saved : d));
      onDirectivesChanged(nextList);
      onSelectDirectiveId(saved.id);
      setDraft(structuredClone(saved));
      setToast(
        saved.status === "scheduled"
          ? `Scheduled "${saved.title}" for ${saved.startDate}.`
          : `Applied "${saved.title}" to student decks.`,
      );
    } catch {
      setErrorMsg("Network error while saving theme.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!draft || busy || draft.id.startsWith("draft_")) return;
    const nextStatus: DirectiveStatus =
      draft.status === "active" ? "paused" : "active";
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/room/builder/${encodeURIComponent(draft.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toPayloadInput(draft, nextStatus)),
        },
      );
      const data = (await res.json()) as {
        directive?: BuilderDirective;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.directive) {
        setErrorMsg(data.message ?? data.error ?? "Could not update status.");
        return;
      }
      const nextList = directives.map((d) =>
        d.id === data.directive!.id ? data.directive! : d,
      );
      onDirectivesChanged(nextList);
      setDraft(structuredClone(data.directive));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!draft || busy) return;
    if (draft.id.startsWith("draft_")) {
      const fallback = directives[0] ?? makeBlankDraft(true);
      setDraft(structuredClone(fallback));
      onSelectDirectiveId(fallback.id);
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/room/builder/${encodeURIComponent(draft.id)}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        setErrorMsg("Could not remove theme.");
        return;
      }
      const nextList = directives.filter((d) => d.id !== draft.id);
      onDirectivesChanged(nextList);
      const nextSel = nextList[0] ?? makeBlankDraft(true);
      setDraft(structuredClone(nextSel));
      onSelectDirectiveId(nextSel.id);
    } finally {
      setBusy(false);
    }
  };

  const savedAndDraftList = useMemo(() => {
    if (draft?.id.startsWith("draft_")) return [draft, ...directives];
    return directives;
  }, [draft, directives]);

  const activeStrengthHint =
    STRENGTH_OPTIONS.find((o) => o.id === draft?.blendIntensity)?.hint ?? "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      {/* Compact single-line top strip */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {savedAndDraftList.map((item) => {
            const selected = draft?.id === item.id;
            const isActive = item.status === "active";
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`builder-tray-item-${item.id}`}
                onClick={() => {
                  setDraft(structuredClone(item));
                  onSelectDirectiveId(item.id);
                  setErrorMsg(null);
                  setToast(null);
                }}
                className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#58b6fa] ${
                  selected
                    ? "border-white/30 bg-white/10 text-[#f6f1ea]"
                    : "border-white/10 bg-transparent text-[#9aa5c4] hover:border-white/20 hover:text-[#f6f1ea]"
                }`}
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{
                    background: isActive ? item.accentColor : "transparent",
                    border: isActive ? "none" : `1.5px solid ${item.accentColor}`,
                  }}
                />
                <span className="max-w-[180px] truncate">
                  {item.title || "Untitled"}
                </span>
                {item.status === "scheduled" && (
                  <span className="text-[11px] text-[#9aa5c4]">Next wk</span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            data-testid="builder-new-theme-btn"
            onClick={() => {
              const blank = makeBlankDraft(
                activeDirectives.length < MAX_ACTIVE_BUILDER_DIRECTIVES,
              );
              setDraft(blank);
              onSelectDirectiveId(blank.id);
              setErrorMsg(null);
              setToast(null);
            }}
            className="rounded-full border border-dashed border-white/20 px-3 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-[#58b6fa]"
          >
            + New
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {draft && !draft.id.startsWith("draft_") && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleToggleStatus()}
                className="font-medium text-[#9aa5c4] hover:text-[#f6f1ea] disabled:opacity-45"
              >
                {draft.status === "active" ? "Pause" : "Activate"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDelete()}
                className="font-medium text-[#f87171] hover:text-[#fecaca] disabled:opacity-45"
              >
                Remove
              </button>
            </>
          )}
          <Link
            href="/s/demo-space-lesson"
            data-testid="builder-open-student-link"
            className="rounded-full border border-[#58b6fa]/40 bg-[#58b6fa]/10 px-3 py-1 font-semibold text-[#7dd3fc] hover:bg-[#58b6fa]/20"
          >
            Open student view ↗
          </Link>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          data-testid="builder-toast"
          className="mb-5 flex items-center justify-between rounded-xl border border-[#48e29a]/40 bg-[#48e29a]/10 px-4 py-2.5 text-xs text-[#a7f3d0]"
        >
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          data-testid="builder-error-banner"
          className="mb-5 flex items-center justify-between rounded-xl border border-[#f87171]/40 bg-[#f87171]/10 px-4 py-2.5 text-xs text-[#fecaca]"
        >
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {draft && (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT PANE: Flat 15-second composer */}
          <section className="space-y-6 lg:col-span-5">
            {/* Topic */}
            <div className="space-y-3">
              <label
                htmlFor="builder-title-input"
                className="block text-sm font-semibold text-[#f6f1ea]"
              >
                What are you weaving into lessons?
              </label>
              <input
                id="builder-title-input"
                type="text"
                data-testid="builder-title-input"
                value={draft.title}
                placeholder="e.g. Black History Month, Solar Eclipse, Local Field Trip"
                onChange={(e) => {
                  const val = e.target.value;
                  const matchedPreset = BUILDER_PRESETS.find(
                    (p) => p.label === val,
                  );
                  setDraft({
                    ...draft,
                    title: val,
                    presetId: matchedPreset ? matchedPreset.id : null,
                  });
                }}
                className="w-full rounded-xl border border-white/15 bg-[#0f1422] px-3.5 py-2.5 text-sm font-medium text-[#f6f1ea] placeholder-[#64748b] focus-visible:outline-2 focus-visible:outline-[#58b6fa]"
              />

              <div className="flex flex-wrap gap-1.5">
                {BUILDER_PRESETS.map((preset) => {
                  const selected = draft.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-testid={`builder-preset-${preset.id}`}
                      onClick={() =>
                        setDraft({
                          ...draft,
                          presetId: preset.id,
                          title: preset.label,
                          summary: preset.defaultSummary,
                          keyFacts: [...preset.defaultKeyFacts],
                          vocab: [...preset.defaultVocab],
                          accentColor: preset.accentColor,
                          targetSubjects: [...preset.defaultSubjects],
                          packOverrides: {},
                        })
                      }
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#58b6fa] ${
                        selected
                          ? "border-[#58b6fa] bg-[#58b6fa]/15 text-[#f6f1ea]"
                          : "border-white/10 bg-transparent text-[#9aa5c4] hover:border-white/25 hover:text-[#f6f1ea]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                aria-label="Optional steering note"
                data-testid="builder-summary-input"
                value={draft.summary}
                placeholder="Optional angle or local detail for students..."
                onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#0f1422]/70 px-3.5 py-2 text-xs text-[#e2e8f0] placeholder-[#64748b] focus-visible:outline-2 focus-visible:outline-[#58b6fa]"
              />

              {piiVerdict.verdict === "block" && (
                <div
                  role="alert"
                  data-testid="builder-pii-warning"
                  className="rounded-xl border border-[#f87171]/40 bg-[#f87171]/10 px-3 py-2 text-xs text-[#fecaca]"
                >
                  {piiVerdict.message}
                </div>
              )}
            </div>

            {/* Strength */}
            <div className="space-y-2 border-t border-white/10 pt-5">
              <div className="text-sm font-semibold text-[#f6f1ea]">
                How strong?
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#0a0e1a] p-1">
                {STRENGTH_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`builder-intensity-${opt.id}`}
                    onClick={() => setDraft({ ...draft, blendIntensity: opt.id })}
                    className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#58b6fa] ${
                      draft.blendIntensity === opt.id
                        ? "bg-white text-black"
                        : "text-[#9aa5c4] hover:text-[#f6f1ea]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#9aa5c4]">{activeStrengthHint}</p>
            </div>

            {/* When */}
            <div className="space-y-2 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#f6f1ea]">When</span>
                <button
                  type="button"
                  onClick={() => setShowCustomDates((v) => !v)}
                  className="text-xs font-medium text-[#9aa5c4] hover:text-[#f6f1ea]"
                >
                  {showCustomDates ? "Hide dates" : "Custom dates"}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "this_week", label: "This week", s: thisMon, e: thisFri },
                    { id: "next_week", label: "Next week", s: nextMon, e: nextFri },
                    { id: "month", label: "This month", s: monthStart, e: monthEnd },
                  ] as const
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, startDate: w.s, endDate: w.e })
                    }
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#58b6fa] ${
                      activeWindowKind === w.id
                        ? "border-white/30 bg-white/10 text-[#f6f1ea]"
                        : "border-white/10 text-[#9aa5c4] hover:text-[#f6f1ea]"
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>

              {showCustomDates && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <input
                    type="date"
                    aria-label="Start date"
                    value={draft.startDate}
                    onChange={(e) =>
                      setDraft({ ...draft, startDate: e.target.value })
                    }
                    className="rounded-xl border border-white/15 bg-[#0f1422] px-2.5 py-1.5 text-xs text-[#f6f1ea]"
                  />
                  <input
                    type="date"
                    aria-label="End date"
                    value={draft.endDate}
                    onChange={(e) =>
                      setDraft({ ...draft, endDate: e.target.value })
                    }
                    className="rounded-xl border border-white/15 bg-[#0f1422] px-2.5 py-1.5 text-xs text-[#f6f1ea]"
                  />
                </div>
              )}
            </div>

            {/* Collapsed Subjects & Groups disclosure */}
            <div className="border-t border-white/10 pt-4">
              <button
                type="button"
                data-testid="builder-fine-tune-toggle"
                aria-expanded={showFineTune}
                onClick={() => setShowFineTune((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-semibold text-[#9aa5c4] hover:text-[#f6f1ea]"
              >
                <span>
                  Subjects &amp; groups ({draft.targetSubjects.length} subjects ·{" "}
                  {draft.targetPackIds.length} groups)
                </span>
                <span>{showFineTune ? "Hide" : "Customize"}</span>
              </button>

              {showFineTune && (
                <div className="mt-3 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {BUILDER_SUBJECTS.map((subj) => {
                      const on = draft.targetSubjects.includes(subj);
                      return (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => {
                            if (on && draft.targetSubjects.length <= 1) return;
                            setDraft({
                              ...draft,
                              targetSubjects: on
                                ? draft.targetSubjects.filter((s) => s !== subj)
                                : [...draft.targetSubjects, subj],
                            });
                          }}
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                            on
                              ? "border-[#58b6fa]/60 bg-[#58b6fa]/15 text-[#f6f1ea]"
                              : "border-white/10 text-[#9aa5c4] opacity-55"
                          }`}
                        >
                          {SUBJECT_LABELS[subj]}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {CANONICAL_PACK_IDS.map((pid) => {
                      const pack = packs.find((p) => p.id === pid);
                      const on = draft.targetPackIds.includes(pid);
                      const color = pack?.color ?? PACK_COLORS[pid] ?? "#38bdf8";
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => {
                            if (on && draft.targetPackIds.length <= 1) return;
                            setDraft({
                              ...draft,
                              targetPackIds: on
                                ? draft.targetPackIds.filter((id) => id !== pid)
                                : [...draft.targetPackIds, pid],
                            });
                          }}
                          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                            on
                              ? "border-white/30 bg-white/10 text-[#f6f1ea]"
                              : "border-white/10 text-[#9aa5c4] opacity-50"
                          }`}
                        >
                          <span
                            className="inline-block h-2 w-2 rounded-full"
                            style={{ background: color }}
                          />
                          <span>{pack?.label ?? pid}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* One Smart Primary CTA */}
            <button
              type="button"
              data-testid="builder-apply-btn"
              disabled={busy || piiVerdict.verdict === "block"}
              onClick={() => void handleApply()}
              className="w-full rounded-xl bg-white px-4 py-3 text-sm font-bold text-black transition-colors hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-[#58b6fa] disabled:opacity-45"
            >
              {primaryLabel}
            </button>
          </section>

          {/* RIGHT PANE: Unified live preview */}
          <section className="rounded-2xl border border-white/10 bg-[#0d1220] p-5 lg:col-span-7">
            <BuilderPreview
              directive={draft}
              packs={packs}
              previews={previews}
              selectedPackId={selectedPackId}
              onSelectPack={setSelectedPackId}
              onPackOverrideChange={(packId, value) => {
                if (value === "muted") {
                  if (draft.targetPackIds.length <= 1) return;
                  setDraft({
                    ...draft,
                    targetPackIds: draft.targetPackIds.filter((id) => id !== packId),
                  });
                  return;
                }
                const nextTargets = draft.targetPackIds.includes(packId)
                  ? draft.targetPackIds
                  : [...draft.targetPackIds, packId];
                const nextOverrides = { ...draft.packOverrides };
                const curOv = { ...(nextOverrides[packId] ?? {}) };
                delete curOv.disabled;
                if (value === "inherit") delete curOv.intensity;
                else curOv.intensity = value;
                nextOverrides[packId] = curOv;
                setDraft({
                  ...draft,
                  targetPackIds: nextTargets,
                  packOverrides: nextOverrides,
                });
              }}
              onEditBlock={(packId, blockId, patch) => {
                const nextOverrides = { ...draft.packOverrides };
                const curOv = { ...(nextOverrides[packId] ?? {}) };
                const curEdits = { ...(curOv.blockEdits ?? {}) };
                curEdits[blockId] = patch;
                curOv.blockEdits = curEdits;
                nextOverrides[packId] = curOv;
                setDraft({ ...draft, packOverrides: nextOverrides });
              }}
              onResetBlock={(packId, blockId) => {
                const nextOverrides = { ...draft.packOverrides };
                const curOv = { ...(nextOverrides[packId] ?? {}) };
                const curEdits = { ...(curOv.blockEdits ?? {}) };
                delete curEdits[blockId];
                curOv.blockEdits = curEdits;
                nextOverrides[packId] = curOv;
                setDraft({ ...draft, packOverrides: nextOverrides });
              }}
            />
          </section>
        </div>
      )}
    </div>
  );
}
