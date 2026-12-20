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
  type PackBlockEdit,
  type PackOverride,
} from "@/domain/builder/types";
import type { PoolClient } from "pg";
import { withTeacherDb } from "@/lib/db";
import {
  normalizeForHash,
  PII_SCANNER_VERSION,
  scanBuilderInputForPii,
  sha256Hex,
} from "@/lib/security/pii";
import { isValidUuid, type PackId } from "@/lib/switch-requests/model";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const PRESET_RE = /^[a-z0-9_]{2,50}$/;

const VALID_INTENSITIES = new Set<BlendIntensity>(["subtle", "balanced", "spotlight"]);
const VALID_TILTS = new Set<ModalityTilt>(["balanced", "story_rich", "hands_on", "game_visual"]);
const VALID_STATUSES = new Set<DirectiveStatus>(["active", "scheduled", "paused"]);
const VALID_SUBJECTS = new Set<BuilderSubject>(BUILDER_SUBJECTS);
const VALID_PACKS = new Set<PackId>(CANONICAL_PACK_IDS);

export type BuilderMutationResult =
  | { ok: true; directive: BuilderDirective }
  | {
      ok: false;
      status: number;
      error: string;
      message: string;
      ruleId?: string;
      excerpt?: string;
      maxActive?: number;
    };

type BuilderRow = {
  id: string;
  preset_id: string | null;
  title: string;
  summary: string;
  key_facts: string[] | null;
  vocab: string[] | null;
  accent_color: string;
  start_date: Date | string;
  end_date: Date | string;
  status: DirectiveStatus;
  priority: number;
  blend_intensity: BlendIntensity;
  modality_tilt: ModalityTilt;
  target_subjects: string[];
  target_pack_ids: string[];
  pack_overrides: Record<string, PackOverride> | null;
  is_demo: boolean;
  updated_at: Date | string;
};

function toIsoDate(val: Date | string): string {
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

export function rowToBuilderDirective(r: BuilderRow): BuilderDirective {
  return {
    id: r.id,
    presetId: r.preset_id ?? null,
    title: r.title,
    summary: r.summary ?? "",
    keyFacts: Array.isArray(r.key_facts) ? r.key_facts : [],
    vocab: Array.isArray(r.vocab) ? r.vocab : [],
    accentColor: r.accent_color || "#f59e0b",
    startDate: toIsoDate(r.start_date),
    endDate: toIsoDate(r.end_date),
    status: r.status,
    priority: r.priority === 2 ? 2 : 1,
    blendIntensity: r.blend_intensity,
    modalityTilt: r.modality_tilt,
    targetSubjects: (r.target_subjects ?? []).filter((s): s is BuilderSubject =>
      VALID_SUBJECTS.has(s as BuilderSubject),
    ),
    targetPackIds: (r.target_pack_ids ?? []).filter((p): p is PackId =>
      VALID_PACKS.has(p as PackId),
    ),
    packOverrides: r.pack_overrides && typeof r.pack_overrides === "object" ? r.pack_overrides : {},
    isDemo: Boolean(r.is_demo),
    updatedAt: r.updated_at instanceof Date ? r.updated_at.toISOString() : String(r.updated_at),
  };
}

function sanitizePackOverrides(raw: unknown): Partial<Record<PackId, PackOverride>> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Partial<Record<PackId, PackOverride>> = {};
  for (const [packKey, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_PACKS.has(packKey as PackId) || !val || typeof val !== "object" || Array.isArray(val)) {
      continue;
    }
    const rec = val as Record<string, unknown>;
    const ov: PackOverride = {};
    if (typeof rec.disabled === "boolean") ov.disabled = rec.disabled;
    if (typeof rec.intensity === "string" && VALID_INTENSITIES.has(rec.intensity as BlendIntensity)) {
      ov.intensity = rec.intensity as BlendIntensity;
    }
    if (rec.blockEdits && typeof rec.blockEdits === "object" && !Array.isArray(rec.blockEdits)) {
      const edits: Record<string, PackBlockEdit> = {};
      for (const [blockId, editVal] of Object.entries(rec.blockEdits as Record<string, unknown>)) {
        if (!editVal || typeof editVal !== "object" || Array.isArray(editVal)) continue;
        const eRec = editVal as Record<string, unknown>;
        const cleanBlockId = blockId.trim().slice(0, 80);
        if (!cleanBlockId) continue;
        const cleanEdit: PackBlockEdit = {};
        if (typeof eRec.title === "string" && eRec.title.trim()) {
          cleanEdit.title = eRec.title.trim().slice(0, 140);
        }
        if (typeof eRec.instr === "string" && eRec.instr.trim()) {
          cleanEdit.instr = eRec.instr.trim().slice(0, 320);
        }
        if (cleanEdit.title || cleanEdit.instr) {
          edits[cleanBlockId] = cleanEdit;
        }
      }
      if (Object.keys(edits).length > 0) ov.blockEdits = edits;
    }
    out[packKey as PackId] = ov;
  }
  return out;
}

export function validateBuilderDirectiveInput(
  raw: unknown,
): { ok: true; data: BuilderDirectiveInput } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "Invalid request body" };
  }
  const r = raw as Record<string, unknown>;

  const title = typeof r.title === "string" ? r.title.trim() : "";
  if (title.length < 1 || title.length > 120) {
    return { ok: false, error: "Title must be between 1 and 120 characters." };
  }

  const presetId =
    typeof r.presetId === "string" && PRESET_RE.test(r.presetId.trim())
      ? r.presetId.trim()
      : null;

  const summary = typeof r.summary === "string" ? r.summary.trim().slice(0, 600) : "";

  const keyFacts = Array.isArray(r.keyFacts)
    ? r.keyFacts
        .filter((x): x is string => typeof x === "string")
        .map((s) => s.trim().slice(0, 140))
        .filter(Boolean)
        .slice(0, 8)
    : [];

  const vocab = Array.isArray(r.vocab)
    ? r.vocab
        .filter((x): x is string => typeof x === "string")
        .map((s) => s.trim().replace(/^#/, "").slice(0, 50))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  const accentColor =
    typeof r.accentColor === "string" && HEX_RE.test(r.accentColor.trim())
      ? r.accentColor.trim()
      : "#f59e0b";

  const startDate = typeof r.startDate === "string" ? r.startDate.trim() : "";
  const endDate = typeof r.endDate === "string" ? r.endDate.trim() : "";
  if (!DATE_RE.test(startDate) || !DATE_RE.test(endDate) || endDate < startDate) {
    return { ok: false, error: "Invalid startDate or endDate." };
  }

  const status: DirectiveStatus =
    typeof r.status === "string" && VALID_STATUSES.has(r.status as DirectiveStatus)
      ? (r.status as DirectiveStatus)
      : "active";

  const priority: 1 | 2 = r.priority === 2 ? 2 : 1;

  const blendIntensity: BlendIntensity =
    typeof r.blendIntensity === "string" && VALID_INTENSITIES.has(r.blendIntensity as BlendIntensity)
      ? (r.blendIntensity as BlendIntensity)
      : "balanced";

  const modalityTilt: ModalityTilt =
    typeof r.modalityTilt === "string" && VALID_TILTS.has(r.modalityTilt as ModalityTilt)
      ? (r.modalityTilt as ModalityTilt)
      : "balanced";

  const targetSubjects = Array.isArray(r.targetSubjects)
    ? Array.from(
        new Set(
          r.targetSubjects.filter(
            (s): s is BuilderSubject =>
              typeof s === "string" && VALID_SUBJECTS.has(s as BuilderSubject),
          ),
        ),
      )
    : [];
  if (targetSubjects.length === 0) {
    return { ok: false, error: "Select at least one target subject." };
  }

  const targetPackIds = Array.isArray(r.targetPackIds)
    ? Array.from(
        new Set(
          r.targetPackIds.filter(
            (p): p is PackId => typeof p === "string" && VALID_PACKS.has(p as PackId),
          ),
        ),
      )
    : [];
  if (targetPackIds.length === 0) {
    return { ok: false, error: "Select at least one interest group." };
  }

  const packOverrides = sanitizePackOverrides(r.packOverrides);

  return {
    ok: true,
    data: {
      presetId,
      title,
      summary,
      keyFacts,
      vocab,
      accentColor,
      startDate,
      endDate,
      status,
      priority,
      blendIntensity,
      modalityTilt,
      targetSubjects,
      targetPackIds,
      packOverrides,
    },
  };
}

function collectScannableText(input: BuilderDirectiveInput): string {
  const parts: string[] = [
    input.title,
    input.summary,
    ...input.keyFacts,
    ...input.vocab,
  ];
  for (const ov of Object.values(input.packOverrides)) {
    if (!ov?.blockEdits) continue;
    for (const edit of Object.values(ov.blockEdits)) {
      if (edit.title) parts.push(edit.title);
      if (edit.instr) parts.push(edit.instr);
    }
  }
  return parts.filter(Boolean).join("\n");
}

async function runPiiGateForBuilder(
  client: PoolClient,
  teacherId: string,
  classId: string,
  input: BuilderDirectiveInput,
): Promise<
  | { ok: true; piiScanId: string }
  | { ok: false; ruleId: string; excerpt: string; message: string }
> {
  const rosterRes = await client.query<{ first_name: string }>(
    `SELECT first_name FROM public.students WHERE class_id = $1::uuid`,
    [classId],
  );
  const firstNames = rosterRes.rows.map((r) => r.first_name);
  const combined = collectScannableText(input);
  const normalizedHash = await sha256Hex(normalizeForHash(combined || input.title));
  const verdict = scanBuilderInputForPii(combined, firstNames);

  const scanRes = await client.query<{ id: string }>(
    `INSERT INTO public.pii_scans
       (teacher_id, verdict, rule_id, scanned_text_sha256, scanner_version)
     VALUES ($1::uuid, $2, $3, $4, $5)
     RETURNING id`,
    [
      teacherId,
      verdict.verdict,
      verdict.verdict === "block" ? verdict.ruleId : null,
      normalizedHash,
      PII_SCANNER_VERSION,
    ],
  );

  if (verdict.verdict === "block") {
    return {
      ok: false,
      ruleId: verdict.ruleId,
      excerpt: verdict.excerpt,
      message: verdict.message,
    };
  }

  return { ok: true, piiScanId: scanRes.rows[0]!.id };
}

export async function listBuilderDirectivesForClass(
  client: PoolClient,
  classId: string,
): Promise<BuilderDirective[]> {
  const res = await client.query<BuilderRow>(
    `SELECT id, preset_id, title, summary, key_facts, vocab, accent_color,
            start_date, end_date, status, priority, blend_intensity, modality_tilt,
            target_subjects, target_pack_ids, pack_overrides, is_demo, updated_at
       FROM public.builder_directives
      WHERE class_id = $1::uuid
      ORDER BY (status = 'active') DESC, priority ASC, updated_at DESC`,
    [classId],
  );
  return res.rows.map(rowToBuilderDirective);
}

export async function listBuilderDirectives(): Promise<BuilderDirective[]> {
  return withTeacherDb(async (client) => {
    const clsRes = await client.query<{ id: string }>(
      `SELECT id FROM public.classes ORDER BY created_at ASC LIMIT 1`,
    );
    const classId = clsRes.rows[0]?.id;
    if (!classId) return [];
    return listBuilderDirectivesForClass(client, classId);
  });
}

function classifyDbError(err: unknown): BuilderMutationResult | null {
  const msg = err && typeof err === "object" && "message" in err ? String((err as { message?: unknown }).message) : "";
  if (/max\s+\d+\s+active\s+overlapping\s+themes/i.test(msg)) {
    return {
      ok: false,
      status: 409,
      error: "MAX_ACTIVE_DIRECTIVES",
      message: `Maximum ${MAX_ACTIVE_BUILDER_DIRECTIVES} overlapping active themes allowed. Pause an active theme or schedule for another week.`,
      maxActive: MAX_ACTIVE_BUILDER_DIRECTIVES,
    };
  }
  return null;
}

export async function createBuilderDirective(
  input: BuilderDirectiveInput,
): Promise<BuilderMutationResult> {
  return withTeacherDb(async (client) => {
    const clsRes = await client.query<{ id: string; teacher_id: string }>(
      `SELECT id, teacher_id FROM public.classes ORDER BY created_at ASC LIMIT 1`,
    );
    const cls = clsRes.rows[0];
    if (!cls) {
      return { ok: false, status: 404, error: "CLASS_NOT_FOUND", message: "Class not found." };
    }

    const pii = await runPiiGateForBuilder(client, cls.teacher_id, cls.id, input);
    if (!pii.ok) {
      return {
        ok: false,
        status: 422,
        error: "PII_BLOCKED",
        message: pii.message,
        ruleId: pii.ruleId,
        excerpt: pii.excerpt,
      };
    }

    try {
      const res = await client.query<BuilderRow>(
        `INSERT INTO public.builder_directives (
           class_id, teacher_id, preset_id, title, summary, key_facts, vocab,
           accent_color, start_date, end_date, status, priority,
           blend_intensity, modality_tilt, target_subjects, target_pack_ids,
           pack_overrides, pii_scan_id, is_demo
         ) VALUES (
           $1::uuid, $2::uuid, $3, $4, $5, $6::text[], $7::text[],
           $8, $9::date, $10::date, $11, $12,
           $13, $14, $15::text[], $16::text[],
           $17::jsonb, $18::uuid, false
         )
         RETURNING id, preset_id, title, summary, key_facts, vocab, accent_color,
                   start_date, end_date, status, priority, blend_intensity, modality_tilt,
                   target_subjects, target_pack_ids, pack_overrides, is_demo, updated_at`,
        [
          cls.id,
          cls.teacher_id,
          input.presetId,
          input.title,
          input.summary,
          input.keyFacts,
          input.vocab,
          input.accentColor,
          input.startDate,
          input.endDate,
          input.status,
          input.priority,
          input.blendIntensity,
          input.modalityTilt,
          input.targetSubjects,
          input.targetPackIds,
          JSON.stringify(input.packOverrides),
          pii.piiScanId,
        ],
      );
      return { ok: true, directive: rowToBuilderDirective(res.rows[0]!) };
    } catch (err) {
      const classified = classifyDbError(err);
      if (classified) return classified;
      throw err;
    }
  });
}

export async function updateBuilderDirective(
  directiveId: string,
  input: BuilderDirectiveInput,
): Promise<BuilderMutationResult> {
  if (!isValidUuid(directiveId)) {
    return { ok: false, status: 400, error: "INVALID_ID", message: "Invalid directive ID." };
  }

  return withTeacherDb(async (client) => {
    const existingRes = await client.query<{ id: string; class_id: string; teacher_id: string }>(
      `SELECT id, class_id, teacher_id FROM public.builder_directives WHERE id = $1::uuid`,
      [directiveId],
    );
    const existing = existingRes.rows[0];
    if (!existing) {
      return { ok: false, status: 404, error: "NOT_FOUND", message: "Directive not found." };
    }

    const pii = await runPiiGateForBuilder(client, existing.teacher_id, existing.class_id, input);
    if (!pii.ok) {
      return {
        ok: false,
        status: 422,
        error: "PII_BLOCKED",
        message: pii.message,
        ruleId: pii.ruleId,
        excerpt: pii.excerpt,
      };
    }

    try {
      const res = await client.query<BuilderRow>(
        `UPDATE public.builder_directives
            SET preset_id = $2,
                title = $3,
                summary = $4,
                key_facts = $5::text[],
                vocab = $6::text[],
                accent_color = $7,
                start_date = $8::date,
                end_date = $9::date,
                status = $10,
                priority = $11,
                blend_intensity = $12,
                modality_tilt = $13,
                target_subjects = $14::text[],
                target_pack_ids = $15::text[],
                pack_overrides = $16::jsonb,
                pii_scan_id = $17::uuid
          WHERE id = $1::uuid
          RETURNING id, preset_id, title, summary, key_facts, vocab, accent_color,
                    start_date, end_date, status, priority, blend_intensity, modality_tilt,
                    target_subjects, target_pack_ids, pack_overrides, is_demo, updated_at`,
        [
          directiveId,
          input.presetId,
          input.title,
          input.summary,
          input.keyFacts,
          input.vocab,
          input.accentColor,
          input.startDate,
          input.endDate,
          input.status,
          input.priority,
          input.blendIntensity,
          input.modalityTilt,
          input.targetSubjects,
          input.targetPackIds,
          JSON.stringify(input.packOverrides),
          pii.piiScanId,
        ],
      );
      return { ok: true, directive: rowToBuilderDirective(res.rows[0]!) };
    } catch (err) {
      const classified = classifyDbError(err);
      if (classified) return classified;
      throw err;
    }
  });
}

export async function deleteBuilderDirective(directiveId: string): Promise<boolean> {
  if (!isValidUuid(directiveId)) return false;
  return withTeacherDb(async (client) => {
    const res = await client.query(
      `DELETE FROM public.builder_directives WHERE id = $1::uuid RETURNING id`,
      [directiveId],
    );
    return (res.rowCount ?? 0) > 0;
  });
}
