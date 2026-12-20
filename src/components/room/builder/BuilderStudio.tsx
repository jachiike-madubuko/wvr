"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BUILDER_PRESETS, getBuilderPreset } from "@/domain/builder/presets";
import {
  BUILDER_SUBJECTS,
  CANONICAL_PACK_IDS,
  MAX_ACTIVE_BUILDER_DIRECTIVES,
  type BlendIntensity,
  type BuilderDirective,
  type BuilderDirectiveInput,
  type BuilderSubject,
  type DirectiveStatus,
  type ModalityTilt,
} from "@/domain/builder/types";
import { buildAllPackPreviews } from "@/domain/builder/weave";
import { addDays, isoDate, mondayOf } from "@/lib/room/dates";
import { PACK_COLORS, type RoomPack, type RoomStudent } from "@/lib/room/types";
import { scanBuilderInputForPii } from "@/lib/security/pii";
import { adaptDeckForPack, buildMosaicDeck } from "@/lib/student-path/deck";
import type { PackId } from "@/lib/switch-requests/model";
import { GroupDeckInspector } from "./GroupDeckInspector";
import { GroupMatrixPreview } from "./GroupMatrixPreview";
import { StudentDeckSimulator } from "./StudentDeckSimulator";

const SUBJECT_LABELS: Record<BuilderSubject, string> = {
  math: "Math",
  ela: "ELA",
  science: "Science",
  social_studies: "Social Studies",
  art: "Art",
};

function makeBlankDraft(canActivate: boolean): BuilderDirective {
  const mon = mondayOf(isoDate(new Date()));
  const fri = addDays(mon, 4);
  const bhm = BUILDER_PRESETS[0]!;
  return {
    id: `draft_${Date.now()}`,
    presetId: bhm.id,
    title: bhm.label,
    summary: bhm.defaultSummary,
    keyFacts: [...bhm.defaultKeyFacts],
    vocab: [...bhm.defaultVocab],
    accentColor: bhm.accentColor,
    startDate: mon,
    endDate: fri,
    status: canActivate ? "active" : "scheduled",
    priority: 1,
    blendIntensity: "balanced",
    modalityTilt: "balanced",
    targetSubjects: [...bhm.defaultSubjects],
    targetPackIds: [...CANONICAL_PACK_IDS],
    packOverrides: {},
  };
}

function toPayloadInput(d: BuilderDirective, statusOverride?: DirectiveStatus): BuilderDirectiveInput {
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
    modalityTilt: d.modalityTilt,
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
  const [subView, setSubView] = useState<"matrix" | "inspect" | "sim">("matrix");
  const [selectedPackId, setSelectedPackId] = useState<PackId>("pack_space");
  const [chipInput, setChipInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeDirectives = useMemo(
    () => directives.filter((d) => d.status === "active"),
    [directives],
  );

  // Sync draft when selectedDirectiveId or incoming directives change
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
    const chunks = [
      draft.title,
      draft.summary,
      ...draft.keyFacts,
      ...draft.vocab,
    ];
    for (const ov of Object.values(draft.packOverrides)) {
      if (!ov?.blockEdits) continue;
      for (const edit of Object.values(ov.blockEdits)) {
        if (edit.title) chunks.push(edit.title);
        if (edit.instr) chunks.push(edit.instr);
      }
    }
    return scanBuilderInputForPii(chunks.filter(Boolean).join("\n"), studentFirstNames);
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

  const persistDirective = async (
    targetStatus?: DirectiveStatus,
    label = "Saved",
  ) => {
    if (!draft || busy) return;
    if (piiVerdict.verdict === "block") {
      setErrorMsg(piiVerdict.message);
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    setToast(null);

    const isNew = draft.id.startsWith("draft_");
    const payload = toPayloadInput(draft, targetStatus);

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
        ok?: boolean;
        directive?: BuilderDirective;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.directive) {
        setErrorMsg(data.message ?? data.error ?? "Failed to save Builder theme.");
        return;
      }

      const saved = data.directive;
      const nextList = isNew
        ? [saved, ...directives]
        : directives.map((d) => (d.id === saved.id ? saved : d));
      onDirectivesChanged(nextList);
      onSelectDirectiveId(saved.id);
      setDraft(structuredClone(saved));
      setToast(`${label}: "${saved.title}" (${saved.status})`);
    } catch {
      setErrorMsg("Network error while saving Builder theme.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleExistingStatus = async (item: BuilderDirective) => {
    if (busy) return;
    if (item.id.startsWith("draft_")) return;
    const nextStatus: DirectiveStatus = item.status === "active" ? "paused" : "active";
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/room/builder/${encodeURIComponent(item.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toPayloadInput(item, nextStatus)),
        },
      );
      const data = (await res.json()) as {
        directive?: BuilderDirective;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.directive) {
        setErrorMsg(data.message ?? data.error ?? "Could not update theme status.");
        return;
      }
      const nextList = directives.map((d) =>
        d.id === data.directive!.id ? data.directive! : d,
      );
      onDirectivesChanged(nextList);
      if (draft?.id === data.directive.id) {
        setDraft(structuredClone(data.directive));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDirective = async (item: BuilderDirective) => {
    if (busy) return;
    if (item.id.startsWith("draft_")) {
      const fallback = directives[0] ?? null;
      setDraft(fallback ? structuredClone(fallback) : null);
      onSelectDirectiveId(fallback?.id ?? null);
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/room/builder/${encodeURIComponent(item.id)}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        setErrorMsg("Could not delete theme.");
        return;
      }
      const nextList = directives.filter((d) => d.id !== item.id);
      onDirectivesChanged(nextList);
      const nextSel = nextList[0] ?? null;
      setDraft(nextSel ? structuredClone(nextSel) : makeBlankDraft(true));
      onSelectDirectiveId(nextSel?.id ?? null);
    } finally {
      setBusy(false);
    }
  };

  const applyQuickWindow = (kind: "this_week" | "next_week" | "month") => {
    if (!draft) return;
    const today = new Date();
    const mon = mondayOf(isoDate(today));
    if (kind === "this_week") {
      setDraft({ ...draft, startDate: mon, endDate: addDays(mon, 4) });
    } else if (kind === "next_week") {
      const nextMon = addDays(mon, 7);
      setDraft({ ...draft, startDate: nextMon, endDate: addDays(nextMon, 4) });
    } else {
      const y = today.getFullYear();
      const m = today.getMonth();
      const start = isoDate(new Date(y, m, 1));
      const end = isoDate(new Date(y, m + 1, 0));
      setDraft({ ...draft, startDate: start, endDate: end });
    }
  };

  const savedAndDraftList = useMemo(() => {
    if (draft?.id.startsWith("draft_")) {
      return [draft, ...directives];
    }
    return directives;
  }, [draft, directives]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h1
            className="text-2xl font-bold text-[#f6f1ea]"
            style={{ fontFamily: "var(--font-serif-display)" }}
          >
            Lesson Builder Studio
          </h1>
          <p className="text-xs text-[#8892b0]">
            Steer seasonal, cultural, or regional themes into each interest group while keeping core standards locked.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            data-testid="builder-active-cap-badge"
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-[#cbd5e1]"
          >
            Active {activeDirectives.length}/{MAX_ACTIVE_BUILDER_DIRECTIVES}
          </span>
          <Link
            href="/s/demo-space-lesson"
            data-testid="builder-open-student-link"
            className="rounded-full border border-[#58b6fa]/40 bg-[#58b6fa]/10 px-3.5 py-1.5 text-xs font-semibold text-[#58b6fa] hover:bg-[#58b6fa]/20"
          >
            Open Live Student View ↗
          </Link>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          data-testid="builder-toast"
          className="mb-4 flex items-center justify-between rounded-xl border border-[#48e29a]/40 bg-[#48e29a]/10 px-4 py-2.5 text-xs text-[#a7f3d0]"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          data-testid="builder-error-banner"
          className="mb-4 flex items-center justify-between rounded-xl border border-[#f87171]/40 bg-[#f87171]/10 px-4 py-2.5 text-xs text-[#fecaca]"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* LEFT RAIL (~38% -> 5 cols) */}
        <section className="space-y-4 lg:col-span-5">
          {/* Themes Tray */}
          <div className="rounded-2xl border border-[#232c3f] bg-[#131826] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#f6f1ea]">Themes Tray</h2>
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
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-[#f6f1ea] hover:bg-white/10"
              >
                + New Theme
              </button>
            </div>

            <div className="space-y-2">
              {savedAndDraftList.map((item) => {
                const selected = draft?.id === item.id;
                const isDraft = item.id.startsWith("draft_");
                return (
                  <div
                    key={item.id}
                    data-testid={`builder-tray-item-${item.id}`}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${
                      selected
                        ? "border-[#58b6fa] bg-[#58b6fa]/10"
                        : "border-white/10 bg-[#0a0e1a]/70"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(structuredClone(item));
                        onSelectDirectiveId(item.id);
                        setErrorMsg(null);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ background: item.accentColor }}
                        />
                        <span className="truncate text-xs font-semibold text-[#f6f1ea]">
                          {item.title || "Untitled Theme"}
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#8892b0]">
                        {item.startDate}..{item.endDate} · {item.blendIntensity} ·{" "}
                        {isDraft ? "UNSAVED" : item.status.toUpperCase()}
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {!isDraft && (
                        <button
                          type="button"
                          onClick={() => void handleToggleExistingStatus(item)}
                          disabled={busy}
                          className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-semibold text-[#cbd5e1] hover:bg-white/10 disabled:opacity-45"
                        >
                          {item.status === "active" ? "Pause" : "Activate"}
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        onClick={() => void handleDeleteDirective(item)}
                        disabled={busy}
                        className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-semibold text-[#f87171] hover:bg-[#f87171]/15 disabled:opacity-45"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {draft && (
            <>
              {/* 1. Theme Source */}
              <div className="rounded-2xl border border-[#232c3f] bg-[#131826] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#f6f1ea]">
                    1. Theme Source
                  </h3>
                  <span className="font-mono text-[11px] text-[#8892b0]">
                    Pre-built + Custom
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BUILDER_PRESETS.map((preset) => {
                    const active = draft.presetId === preset.id;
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
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "border-[#58b6fa] bg-[#58b6fa] text-[#05070e]"
                            : "border-white/10 bg-[#0a0e1a] text-[#cbd5e1] hover:border-white/30"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    data-testid="builder-preset-custom"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        presetId: null,
                        title: "Local Community Event",
                        summary:
                          "Connect our local topic across all 6 student interest groups.",
                        keyFacts: ["Local heritage & hands-on discovery"],
                        vocab: ["community", "pattern"],
                        accentColor: "#f59e0b",
                        packOverrides: {},
                      })
                    }
                    className={`rounded-xl border border-dashed px-3 py-1.5 text-xs font-semibold transition-colors ${
                      draft.presetId === null
                        ? "border-[#58b6fa] bg-[#58b6fa] text-[#05070e]"
                        : "border-white/20 bg-[#0a0e1a] text-[#cbd5e1] hover:border-white/40"
                    }`}
                  >
                    + Custom Topic
                  </button>
                </div>
              </div>

              {/* 2. Steering Brief & Live PII Guard */}
              <div className="rounded-2xl border border-[#232c3f] bg-[#131826] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#f6f1ea]">
                    2. Steering Brief
                  </h3>
                  <span
                    data-testid="builder-pii-badge"
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                      piiVerdict.verdict === "pass"
                        ? "border-[#48e29a]/40 bg-[#48e29a]/10 text-[#48e29a]"
                        : "border-[#f87171]/50 bg-[#f87171]/15 text-[#f87171]"
                    }`}
                  >
                    {piiVerdict.verdict === "pass" ? "✓ PII Clear" : "✕ PII Blocked"}
                  </span>
                </div>

                {piiVerdict.verdict === "block" && (
                  <div
                    data-testid="builder-pii-warning"
                    className="rounded-xl border border-[#f87171]/40 bg-[#f87171]/10 p-2.5 text-xs text-[#fecaca]"
                  >
                    {piiVerdict.message}
                  </div>
                )}

                <label className="block text-xs font-medium text-[#cbd5e1]">
                  Theme Title
                  <input
                    type="text"
                    data-testid="builder-title-input"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0a0e1a] px-3 py-2 text-xs text-[#f6f1ea]"
                  />
                </label>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs font-medium text-[#cbd5e1]">
                    <span>Calendar Window</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => applyQuickWindow("this_week")}
                        className="rounded border border-white/15 bg-[#0a0e1a] px-2 py-0.5 font-mono text-[10px] text-[#cbd5e1] hover:border-[#58b6fa]"
                      >
                        This Wk
                      </button>
                      <button
                        type="button"
                        onClick={() => applyQuickWindow("next_week")}
                        className="rounded border border-white/15 bg-[#0a0e1a] px-2 py-0.5 font-mono text-[10px] text-[#cbd5e1] hover:border-[#58b6fa]"
                      >
                        Next Wk
                      </button>
                      <button
                        type="button"
                        onClick={() => applyQuickWindow("month")}
                        className="rounded border border-white/15 bg-[#0a0e1a] px-2 py-0.5 font-mono text-[10px] text-[#cbd5e1] hover:border-[#58b6fa]"
                      >
                        Month
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={draft.startDate}
                      onChange={(e) =>
                        setDraft({ ...draft, startDate: e.target.value })
                      }
                      className="rounded-xl border border-white/15 bg-[#0a0e1a] px-2.5 py-1.5 text-xs text-[#f6f1ea]"
                    />
                    <input
                      type="date"
                      value={draft.endDate}
                      onChange={(e) =>
                        setDraft({ ...draft, endDate: e.target.value })
                      }
                      className="rounded-xl border border-white/15 bg-[#0a0e1a] px-2.5 py-1.5 text-xs text-[#f6f1ea]"
                    />
                  </div>
                </div>

                <label className="block text-xs font-medium text-[#cbd5e1]">
                  Teacher Steering Note
                  <textarea
                    rows={2}
                    data-testid="builder-summary-input"
                    value={draft.summary}
                    onChange={(e) =>
                      setDraft({ ...draft, summary: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#0a0e1a] px-3 py-2 text-xs text-[#f6f1ea]"
                  />
                </label>

                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-[#cbd5e1]">
                    Key Facts &amp; Vocab
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {draft.keyFacts.map((fact, idx) => (
                      <span
                        key={`${fact}-${idx}`}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0a0e1a] px-2.5 py-0.5 text-[11px] text-[#cbd5e1]"
                      >
                        <span>{fact}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              keyFacts: draft.keyFacts.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-[#8892b0] hover:text-[#f87171]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    {draft.vocab.map((word, idx) => (
                      <span
                        key={`${word}-${idx}`}
                        className="inline-flex items-center gap-1 rounded-full border border-dashed border-white/20 bg-[#0a0e1a] px-2.5 py-0.5 font-mono text-[11px] text-[#58b6fa]"
                      >
                        <span>#{word}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              vocab: draft.vocab.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-[#8892b0] hover:text-[#f87171]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={chipInput}
                      onChange={(e) => setChipInput(e.target.value)}
                      placeholder="Add fact or #vocab..."
                      className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#0a0e1a] px-2.5 py-1.5 text-xs text-[#f6f1ea]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = chipInput.trim();
                        if (!val) return;
                        if (val.startsWith("#")) {
                          const tag = val.slice(1).trim();
                          if (tag) {
                            setDraft({ ...draft, vocab: [...draft.vocab, tag] });
                          }
                        } else {
                          setDraft({
                            ...draft,
                            keyFacts: [...draft.keyFacts, val],
                          });
                        }
                        setChipInput("");
                      }}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-[#f6f1ea] hover:bg-white/10"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* 3. Variable Controls */}
              <div className="rounded-2xl border border-[#232c3f] bg-[#131826] p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#f6f1ea]">
                    3. Variable Controls
                  </h3>
                  <span className="font-mono text-[11px] text-[#8892b0]">
                    Light Steering
                  </span>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#cbd5e1]">
                    Blend Intensity
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#0a0e1a] p-1">
                    {(
                      [
                        { id: "subtle", label: "Subtle" },
                        { id: "balanced", label: "Balanced" },
                        { id: "spotlight", label: "Spotlight (+1)" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`builder-intensity-${opt.id}`}
                        onClick={() =>
                          setDraft({ ...draft, blendIntensity: opt.id })
                        }
                        className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                          draft.blendIntensity === opt.id
                            ? "bg-white text-black"
                            : "text-[#8892b0] hover:text-[#f6f1ea]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#cbd5e1]">
                    Block Mix / Modality Tilt
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {(
                      [
                        { id: "balanced", label: "Balanced" },
                        { id: "story_rich", label: "Story-Rich" },
                        { id: "hands_on", label: "Hands-On" },
                        { id: "game_visual", label: "Game/Visual" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`builder-tilt-${opt.id}`}
                        onClick={() =>
                          setDraft({ ...draft, modalityTilt: opt.id })
                        }
                        className={`rounded-xl border px-2 py-1.5 text-xs font-semibold transition-colors ${
                          draft.modalityTilt === opt.id
                            ? "border-[#58b6fa] bg-[#58b6fa]/20 text-[#f6f1ea]"
                            : "border-white/10 bg-[#0a0e1a] text-[#8892b0] hover:text-[#f6f1ea]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#cbd5e1]">
                    Target Subjects
                  </div>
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
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            on
                              ? "border-[#58b6fa]/60 bg-[#58b6fa]/15 text-[#f6f1ea]"
                              : "border-white/10 bg-[#0a0e1a] text-[#8892b0] opacity-60"
                          }`}
                        >
                          {on ? "✓ " : ""}
                          {SUBJECT_LABELS[subj]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#cbd5e1]">
                    Target Interest Groups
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
                          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                            on
                              ? "border-white/30 bg-white/10 text-[#f6f1ea]"
                              : "border-white/10 bg-[#0a0e1a] text-[#8892b0] opacity-55"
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

                <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    data-testid="builder-save-btn"
                    disabled={busy || piiVerdict.verdict === "block"}
                    onClick={() =>
                      void persistDirective(
                        draft.status === "active" ? "active" : "scheduled",
                        "Saved",
                      )
                    }
                    className="flex-1 rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-[#f6f1ea] hover:bg-white/10 disabled:opacity-45"
                  >
                    Save / Schedule
                  </button>
                  <button
                    type="button"
                    data-testid="builder-publish-btn"
                    disabled={busy || piiVerdict.verdict === "block"}
                    onClick={() => void persistDirective("active", "Published")}
                    className="flex-1 rounded-xl bg-white px-3 py-2 text-xs font-bold text-black hover:bg-slate-200 disabled:opacity-45"
                  >
                    Publish to Student Decks
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        {/* RIGHT CANVAS (~62% -> 7 cols) */}
        <section className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-[#232c3f] bg-[#131826] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex flex-wrap gap-1 rounded-full bg-white/5 p-1">
                {(
                  [
                    { id: "matrix", label: "All 6 Groups" },
                    { id: "inspect", label: "Inspect & Tweak" },
                    { id: "sim", label: "Simulated Student Deck" },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    data-testid={`builder-view-${v.id}`}
                    onClick={() => setSubView(v.id)}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                      subView === v.id
                        ? "bg-white text-black"
                        : "text-[#8892b0] hover:text-[#f6f1ea]"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
              {draft && (
                <span className="font-mono text-[11px] text-[#8892b0]">
                  Preview: {draft.title || "Untitled"} ·{" "}
                  {getBuilderPreset(draft.presetId)?.tagline ?? "Custom Theme"}
                </span>
              )}
            </div>

            {!draft ? (
              <div className="p-8 text-center text-xs text-[#8892b0]">
                Select or create a theme to preview adaptations across all 6 interest groups.
              </div>
            ) : subView === "matrix" ? (
              <GroupMatrixPreview
                directive={draft}
                packs={packs}
                previews={previews}
                onPackOverrideChange={(packId, value) => {
                  if (value === "muted") {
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
                onInspectPack={(packId) => {
                  setSelectedPackId(packId);
                  setSubView("inspect");
                }}
              />
            ) : subView === "inspect" ? (
              <GroupDeckInspector
                directive={draft}
                packs={packs}
                previews={previews}
                selectedPackId={selectedPackId}
                onSelectPack={setSelectedPackId}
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
            ) : (
              <StudentDeckSimulator
                directive={draft}
                packs={packs}
                previews={previews}
                selectedPackId={selectedPackId}
                onSelectPack={setSelectedPackId}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
