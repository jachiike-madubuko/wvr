export const PACK_RING_ORDER = [
  "pack_space",
  "pack_animals",
  "pack_cooking",
  "pack_video_games",
  "pack_music",
  "pack_fashion",
] as const;

export type PackId = (typeof PACK_RING_ORDER)[number];

export type InterestNode = {
  id: PackId;
  label: string;
  skinClass: string;
};

export const INTEREST_RING: Record<PackId, InterestNode> = {
  pack_space: {
    id: "pack_space",
    label: "Space",
    skinClass: "wv-skin-pack_space",
  },
  pack_animals: {
    id: "pack_animals",
    label: "Animals",
    skinClass: "wv-skin-pack_animals",
  },
  pack_cooking: {
    id: "pack_cooking",
    label: "Cooking",
    skinClass: "wv-skin-pack_cooking",
  },
  pack_video_games: {
    id: "pack_video_games",
    label: "Video Games",
    skinClass: "wv-skin-pack_video_games",
  },
  pack_music: {
    id: "pack_music",
    label: "Music",
    skinClass: "wv-skin-pack_music",
  },
  pack_fashion: {
    id: "pack_fashion",
    label: "Fashion",
    skinClass: "wv-skin-pack_fashion",
  },
};

export const DEFAULT_TOP_INTERESTS: readonly PackId[] = [
  "pack_space",
  "pack_animals",
  "pack_cooking",
  "pack_video_games",
  "pack_music",
];

/** Fixture credit target (OQ-1 open; never treat as decided product rule). */
export const CREDIT_TARGET_FIXTURE = 10;

export const FORBIDDEN_STUDENT_COPY_RE =
  /\b(?:non-adjacent|adjacent|not next to|galaxy map|ready to travel|travel)\b/i;

export function interestForPack(packId: string): InterestNode {
  return INTEREST_RING[packId as PackId] ?? INTEREST_RING.pack_space;
}

export function denyCopyForPack(packId: string): string {
  return `Your teacher said not now. You are still on ${interestForPack(packId).label}. You can ask again.`;
}

export function normalizeTopInterests(
  topInterests?: readonly string[] | null,
): PackId[] {
  const seen = new Set<PackId>();
  if (Array.isArray(topInterests)) {
    for (const id of topInterests) {
      if (
        (PACK_RING_ORDER as readonly string[]).includes(id) &&
        !seen.has(id as PackId)
      ) {
        seen.add(id as PackId);
      }
    }
  }
  return seen.size > 0 ? Array.from(seen) : [...DEFAULT_TOP_INTERESTS];
}

export function isInTopInterests(
  packId: string,
  topInterests: readonly string[],
): boolean {
  return normalizeTopInterests(topInterests).includes(packId as PackId);
}

export function switchOptionsForStudent(
  currentPackId: string,
  topInterests?: readonly string[] | null,
): { eligible: PackId[]; excluded: PackId[] } {
  const top = normalizeTopInterests(topInterests);
  return {
    eligible: top.filter((id) => id !== currentPackId),
    excluded: PACK_RING_ORDER.filter(
      (id) => id !== currentPackId && !top.includes(id),
    ),
  };
}

export type SwitchKind = "student_request" | "teacher_force";

export type RequestStatus =
  | "pending"
  | "approved"
  | "scheduled"
  | "awaiting_pick"
  | "denied"
  | "applied";

export const OPEN_SWITCH_STATUSES: readonly RequestStatus[] = [
  "pending",
  "approved",
  "scheduled",
  "awaiting_pick",
];

export function isOpenSwitchStatus(status: string): boolean {
  return (OPEN_SWITCH_STATUSES as readonly string[]).includes(status);
}

export type SwitchRequest = {
  id: string;
  studentId: string;
  kind?: SwitchKind;
  fromPackId: string;
  toPackId: string | null;
  status: RequestStatus;
  /** Matches live DB column value (`next_session` or `next_boundary`). OQ-5/OQ-13 still open. */
  scheduledFor: "next_session" | "next_boundary" | null;
  decidedAt: string | null;
  appliedAt?: string | null;
  createdAt?: string;
};

export type StudentSwitchState = {
  active: SwitchRequest | null;
  lastDenied: SwitchRequest | null;
};

export type SwitchTimelineEntry = {
  id: string;
  kind: "student_request_approved" | "teacher_force_started" | "teacher_force_applied";
  studentId: string;
  studentFirstName: string;
  destinationPackId: string | null;
  at: string;
};

export function canRequest(
  fromPackId: string,
  toPackId: string,
  topInterests: readonly string[],
  current: SwitchRequest | null,
  credits: number = CREDIT_TARGET_FIXTURE,
  target: number = CREDIT_TARGET_FIXTURE,
): boolean {
  if (credits < target) return false;
  if (current && isOpenSwitchStatus(current.status)) {
    return false;
  }
  if (fromPackId === toPackId) {
    return false;
  }
  return isInTopInterests(toPackId, topInterests);
}

export function submitRequest(
  studentId: string,
  fromPackId: string,
  toPackId: string,
  topInterests: readonly string[],
  current: SwitchRequest | null,
  credits: number = CREDIT_TARGET_FIXTURE,
  target: number = CREDIT_TARGET_FIXTURE,
): SwitchRequest {
  if (!canRequest(fromPackId, toPackId, topInterests, current, credits, target)) {
    throw new Error("request not allowed");
  }
  return {
    id: crypto.randomUUID(),
    studentId,
    kind: "student_request",
    fromPackId,
    toPackId,
    status: "pending",
    scheduledFor: null,
    decidedAt: null,
  };
}

export function decideRequest(
  request: SwitchRequest,
  decision: "approved" | "denied",
  at: string,
): SwitchRequest {
  if (request.status !== "pending") throw new Error("not pending");
  if (decision === "denied") {
    return { ...request, status: "denied", scheduledFor: null, decidedAt: at };
  }
  return {
    ...request,
    status: "approved",
    scheduledFor: "next_session",
    decidedAt: at,
  };
}

/** Denied requests do not stay in the way of a new ask (D-9 / OQ-8). */
export function afterDeny(request: SwitchRequest): null {
  if (request.status !== "denied") throw new Error("expected denied");
  return null;
}

export function applyApproved(request: SwitchRequest): {
  request: SwitchRequest;
  packId: string;
} {
  if (request.status !== "approved" || !request.toPackId) {
    throw new Error("nothing scheduled");
  }
  return {
    request: { ...request, status: "applied", scheduledFor: null },
    packId: request.toPackId,
  };
}

export function startForce(
  studentId: string,
  fromPackId: string,
  current: SwitchRequest | null,
): SwitchRequest {
  if (current && isOpenSwitchStatus(current.status)) {
    throw new Error("open switch already exists");
  }
  return {
    id: crypto.randomUUID(),
    studentId,
    kind: "teacher_force",
    fromPackId,
    toPackId: null,
    status: "scheduled",
    scheduledFor: "next_boundary",
    decidedAt: new Date().toISOString(),
  };
}

export function advanceBoundary(request: SwitchRequest):
  | { kind: "applied"; request: SwitchRequest; packId: string }
  | { kind: "awaiting_pick"; request: SwitchRequest } {
  const kind = request.kind ?? "student_request";
  if (kind === "student_request" && request.status === "approved" && request.toPackId) {
    return {
      kind: "applied",
      request: { ...request, status: "applied", scheduledFor: null },
      packId: request.toPackId,
    };
  }
  if (kind === "teacher_force" && request.status === "scheduled") {
    return {
      kind: "awaiting_pick",
      request: { ...request, status: "awaiting_pick", toPackId: null },
    };
  }
  throw new Error("nothing scheduled");
}

export function pickForcedDestination(
  request: SwitchRequest,
  toPackId: string,
  topInterests: readonly string[],
  at: string,
): { request: SwitchRequest; packId: string } {
  if (request.kind !== "teacher_force" || request.status !== "awaiting_pick") {
    throw new Error("no force awaiting pick");
  }
  if (toPackId === request.fromPackId) {
    throw new Error("already in destination pack");
  }
  if (!isInTopInterests(toPackId, topInterests)) {
    throw new Error("destination pack is not in top five interests");
  }
  return {
    request: {
      ...request,
      toPackId,
      status: "applied",
      scheduledFor: null,
      appliedAt: at,
    },
    packId: toPackId,
  };
}

export function buildSwitchTimeline(
  records: readonly SwitchRequest[],
  firstNameByStudentId: Readonly<Record<string, string>>,
): SwitchTimelineEntry[] {
  const entries: SwitchTimelineEntry[] = [];
  for (const r of records) {
    const firstName = firstNameByStudentId[r.studentId] ?? "Student";
    const kind = r.kind ?? "student_request";
    if (kind === "student_request") {
      if ((r.status === "approved" || r.status === "applied") && r.toPackId) {
        entries.push({
          id: `${r.id}:approved`,
          kind: "student_request_approved",
          studentId: r.studentId,
          studentFirstName: firstName,
          destinationPackId: r.toPackId,
          at: r.decidedAt ?? r.createdAt ?? "",
        });
      }
      continue;
    }

    entries.push({
      id: `${r.id}:force_started`,
      kind: "teacher_force_started",
      studentId: r.studentId,
      studentFirstName: firstName,
      destinationPackId: null,
      at: r.createdAt ?? r.decidedAt ?? "",
    });
    if (r.status === "applied" && r.toPackId) {
      entries.push({
        id: `${r.id}:force_applied`,
        kind: "teacher_force_applied",
        studentId: r.studentId,
        studentFirstName: firstName,
        destinationPackId: r.toPackId,
        at: r.appliedAt ?? r.createdAt ?? "",
      });
    }
  }
  return entries.sort((a, b) => b.at.localeCompare(a.at));
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export type SwitchRequestDbRow = {
  id: string;
  student_id: string;
  kind: SwitchKind;
  from_pack_id: string;
  to_pack_id: string | null;
  status?: RequestStatus;
  scheduled_for?: "next_session" | "next_boundary" | null;
  decided_at: Date | string | null;
  applied_at: Date | string | null;
  created_at: Date | string;
};

export function rowToSwitchRequest(
  r: SwitchRequestDbRow,
  overrides?: {
    status?: RequestStatus;
    scheduledFor?: "next_session" | "next_boundary" | null;
  },
): SwitchRequest {
  return {
    id: r.id,
    studentId: r.student_id,
    kind: r.kind,
    fromPackId: r.from_pack_id,
    toPackId: r.to_pack_id,
    status: overrides?.status ?? r.status ?? "pending",
    scheduledFor:
      overrides && "scheduledFor" in overrides
        ? (overrides.scheduledFor ?? null)
        : (r.scheduled_for ?? null),
    decidedAt: r.decided_at ? new Date(r.decided_at).toISOString() : null,
    appliedAt: r.applied_at ? new Date(r.applied_at).toISOString() : null,
    createdAt: new Date(r.created_at).toISOString(),
  };
}

export function validateSwitchSubmitPayload(
  input: unknown,
):
  | { ok: true; data: { studentId: string; toPackId: PackId } }
  | { ok: false; error: string } {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Invalid request body" };
  }
  const raw = input as Record<string, unknown>;
  if (typeof raw.studentId !== "string" || !UUID_RE.test(raw.studentId)) {
    return { ok: false, error: "Invalid studentId" };
  }
  if (
    typeof raw.toPackId !== "string" ||
    !(PACK_RING_ORDER as readonly string[]).includes(raw.toPackId)
  ) {
    return { ok: false, error: "Invalid toPackId" };
  }
  return {
    ok: true,
    data: { studentId: raw.studentId, toPackId: raw.toPackId as PackId },
  };
}

export function validateForceSwitchPayload(
  input: unknown,
): { ok: true; data: { studentId: string } } | { ok: false; error: string } {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Invalid request body" };
  }
  const raw = input as Record<string, unknown>;
  const keys = Object.keys(raw);
  if (keys.length !== 1 || keys[0] !== "studentId") {
    return { ok: false, error: "Unexpected fields in force payload" };
  }
  if (typeof raw.studentId !== "string" || !UUID_RE.test(raw.studentId)) {
    return { ok: false, error: "Invalid studentId" };
  }
  return { ok: true, data: { studentId: raw.studentId } };
}

export function validateForcePickPayload(
  input: unknown,
):
  | { ok: true; data: { studentId: string; toPackId: PackId } }
  | { ok: false; error: string } {
  return validateSwitchSubmitPayload(input);
}

export function validateSwitchDecisionPayload(
  input: unknown,
): { ok: true; data: { decision: "approved" | "denied" } } | { ok: false; error: string } {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Invalid request body" };
  }
  const raw = input as Record<string, unknown>;
  const keys = Object.keys(raw);
  if (keys.length !== 1 || keys[0] !== "decision") {
    return { ok: false, error: "Unexpected fields in decision payload" };
  }
  if (raw.decision !== "approved" && raw.decision !== "denied") {
    return { ok: false, error: "Invalid decision" };
  }
  return { ok: true, data: { decision: raw.decision } };
}

export function classifySwitchError(err: unknown): {
  status: number;
  body: { error: string };
} {
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  const message =
    err && typeof err === "object" && "message" in err
      ? String((err as { message?: unknown }).message)
      : "";

  if (code === "23505") {
    return { status: 409, body: { error: "SWITCH_ALREADY_OPEN" } };
  }
  if (code === "40001") {
    return { status: 409, body: { error: "VERSION_CONFLICT" } };
  }
  if (message.includes("credits below target")) {
    return { status: 400, body: { error: "CREDITS_BELOW_TARGET" } };
  }
  if (message.includes("no force awaiting pick")) {
    return { status: 409, body: { error: "NO_FORCE_AWAITING_PICK" } };
  }
  if (message.includes("not in top five")) {
    return { status: 400, body: { error: "NOT_IN_TOP_FIVE" } };
  }
  if (message.includes("already in destination pack")) {
    return { status: 400, body: { error: "ALREADY_IN_PACK" } };
  }
  if (message.includes("student not on this class") || code === "42501") {
    return { status: 404, body: { error: "STUDENT_NOT_FOUND" } };
  }
  return { status: 400, body: { error: "SWITCH_REQUEST_FAILED" } };
}
