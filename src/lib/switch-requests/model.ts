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

export function interestForPack(packId: string): InterestNode {
  return INTEREST_RING[packId as PackId] ?? INTEREST_RING.pack_space;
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

export type RequestStatus = "pending" | "approved" | "denied" | "applied";

export type SwitchRequest = {
  id: string;
  studentId: string;
  fromPackId: string;
  toPackId: string;
  status: RequestStatus;
  /** Matches live DB column value (`next_session` or `next_boundary`). OQ-13 still open. */
  scheduledFor: "next_session" | "next_boundary" | null;
  decidedAt: string | null;
  createdAt?: string;
};

export type StudentSwitchState = {
  active: SwitchRequest | null;
  lastDenied: SwitchRequest | null;
};

export function canRequest(
  fromPackId: string,
  toPackId: string,
  topInterests: readonly string[],
  current: SwitchRequest | null,
): boolean {
  if (current?.status === "pending" || current?.status === "approved") {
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
): SwitchRequest {
  if (!canRequest(fromPackId, toPackId, topInterests, current)) {
    throw new Error("request not allowed");
  }
  return {
    id: crypto.randomUUID(),
    studentId,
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
  if (request.status !== "approved") throw new Error("nothing scheduled");
  return {
    request: { ...request, status: "applied", scheduledFor: null },
    packId: request.toPackId,
  };
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
