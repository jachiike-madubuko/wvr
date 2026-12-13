import { describe, expect, it } from "vitest";
import {
  CREDIT_TARGET_FIXTURE,
  DEFAULT_TOP_INTERESTS,
  FORBIDDEN_STUDENT_COPY_RE,
  INTEREST_RING,
  PACK_RING_ORDER,
  type PackId,
  type SwitchRequest,
  advanceBoundary,
  afterDeny,
  applyApproved,
  buildSwitchTimeline,
  canRequest,
  classifySwitchError,
  decideRequest,
  denyCopyForPack,
  isInTopInterests,
  normalizeTopInterests,
  pickForcedDestination,
  startForce,
  submitRequest,
  switchOptionsForStudent,
  validateForcePickPayload,
  validateForceSwitchPayload,
  validateSwitchDecisionPayload,
  validateSwitchSubmitPayload,
} from "@/lib/switch-requests/model";

const STUDENT_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const COSMO_TOP5: readonly PackId[] = [
  "pack_space",
  "pack_animals",
  "pack_cooking",
  "pack_music",
  "pack_fashion",
];

describe("INTEREST_RING 6 canonical packs & Top 5 helpers", () => {
  it("defines all 6 canonical packs and normalizes Top 5 lists with safe fallback", () => {
    expect(PACK_RING_ORDER).toEqual([
      "pack_space",
      "pack_animals",
      "pack_cooking",
      "pack_video_games",
      "pack_music",
      "pack_fashion",
    ]);

    for (const packId of PACK_RING_ORDER) {
      const node = INTEREST_RING[packId];
      expect(node).toBeDefined();
      expect(node.skinClass).toBe(`wv-skin-${packId}`);
    }

    expect(normalizeTopInterests([])).toEqual([...DEFAULT_TOP_INTERESTS]);
    expect(normalizeTopInterests(["bad_pack"])).toEqual([...DEFAULT_TOP_INTERESTS]);
    expect(
      normalizeTopInterests(["pack_fashion", "pack_space", "pack_fashion", "bad"]),
    ).toEqual(["pack_fashion", "pack_space"]);

    expect(isInTopInterests("pack_fashion", COSMO_TOP5)).toBe(true);
    expect(isInTopInterests("pack_video_games", COSMO_TOP5)).toBe(false);
  });

  it("switchOptionsForStudent returns 4 eligible in rank order + 1 excluded", () => {
    expect(switchOptionsForStudent("pack_space", COSMO_TOP5)).toEqual({
      eligible: ["pack_animals", "pack_cooking", "pack_music", "pack_fashion"],
      excluded: ["pack_video_games"],
    });
  });
});

describe("Credit gate & student switch-request state machine", () => {
  it("blocks all destinations below credit target and unlocks the 4 other Top-5 packs at target", () => {
    expect(CREDIT_TARGET_FIXTURE).toBe(10);

    for (const packId of PACK_RING_ORDER) {
      expect(canRequest("pack_space", packId, COSMO_TOP5, null, 4)).toBe(false);
    }
    expect(() =>
      submitRequest(STUDENT_ID, "pack_space", "pack_animals", COSMO_TOP5, null, 4),
    ).toThrow(/request not allowed/i);

    expect(canRequest("pack_space", "pack_animals", COSMO_TOP5, null, 10)).toBe(true);
    expect(canRequest("pack_space", "pack_fashion", COSMO_TOP5, null, 10)).toBe(true);
    expect(canRequest("pack_space", "pack_cooking", COSMO_TOP5, null, 10)).toBe(true);
    expect(canRequest("pack_space", "pack_music", COSMO_TOP5, null, 10)).toBe(true);
    expect(canRequest("pack_space", "pack_video_games", COSMO_TOP5, null, 10)).toBe(false);
    expect(canRequest("pack_space", "pack_space", COSMO_TOP5, null, 10)).toBe(false);
  });

  it("refuses a second submit while pending or approved, but allows after deny", () => {
    const pending = submitRequest(
      STUDENT_ID,
      "pack_space",
      "pack_animals",
      COSMO_TOP5,
      null,
      10,
    );
    expect(pending.kind).toBe("student_request");
    expect(pending.status).toBe("pending");
    expect(pending.scheduledFor).toBeNull();
    expect(pending.decidedAt).toBeNull();

    expect(canRequest("pack_space", "pack_animals", COSMO_TOP5, pending, 10)).toBe(false);
    expect(() =>
      submitRequest(STUDENT_ID, "pack_space", "pack_animals", COSMO_TOP5, pending, 10),
    ).toThrow(/request not allowed/i);

    const approved = decideRequest(pending, "approved", "2026-11-27T18:00:00Z");
    expect(approved.status).toBe("approved");
    expect(approved.scheduledFor).toBe("next_session");
    expect(canRequest("pack_space", "pack_animals", COSMO_TOP5, approved, 10)).toBe(false);

    const denied = decideRequest(pending, "denied", "2026-11-27T18:01:00Z");
    expect(denied.status).toBe("denied");
    expect(denied.scheduledFor).toBeNull();
    expect(afterDeny(denied)).toBeNull();
    expect(
      canRequest("pack_space", "pack_animals", COSMO_TOP5, afterDeny(denied), 10),
    ).toBe(true);
  });

  it("approve does not change current pack until applyApproved/advanceBoundary, and denied never applies", () => {
    const req = submitRequest(
      STUDENT_ID,
      "pack_space",
      "pack_animals",
      COSMO_TOP5,
      null,
      10,
    );
    const approved = decideRequest(req, "approved", "2026-11-27T18:00:00Z");

    expect(approved.fromPackId).toBe("pack_space");
    expect(approved.toPackId).toBe("pack_animals");

    const applied = applyApproved(approved);
    expect(applied.packId).toBe("pack_animals");
    expect(applied.request.status).toBe("applied");
    expect(applied.request.scheduledFor).toBeNull();

    const denied = decideRequest(req, "denied", "2026-11-27T18:00:00Z");
    expect(() => applyApproved(denied)).toThrow(/nothing scheduled/i);
    expect(() => advanceBoundary(denied)).toThrow(/nothing scheduled/i);
  });
});

describe("Teacher-forced switch & boundary pick state machine", () => {
  it("startForce stores no destination, rejects overlapping open switch, and boundary enters awaiting_pick without moving", () => {
    const forced = startForce(STUDENT_ID, "pack_space", null);
    expect(forced.kind).toBe("teacher_force");
    expect(forced.status).toBe("scheduled");
    expect(forced.toPackId).toBeNull();
    expect(forced.scheduledFor).toBe("next_boundary");

    expect(() => startForce(STUDENT_ID, "pack_space", forced)).toThrow(/open switch/i);
    expect(canRequest("pack_space", "pack_animals", COSMO_TOP5, forced, 10)).toBe(false);

    const atBoundary = advanceBoundary(forced);
    expect(atBoundary.kind).toBe("awaiting_pick");
    expect(atBoundary.request.status).toBe("awaiting_pick");
    expect(atBoundary.request.toPackId).toBeNull();

    // Cannot advance boundary again before student picks
    expect(() => advanceBoundary(atBoundary.request)).toThrow(/nothing scheduled/i);
  });

  it("pickForcedDestination validates Top 5 + non-current pack and applies chosen interest", () => {
    const forced = startForce(STUDENT_ID, "pack_space", null);
    const { request: awaiting } = advanceBoundary(forced);

    expect(() =>
      pickForcedDestination(awaiting, "pack_space", COSMO_TOP5, "2026-11-28T14:00:00Z"),
    ).toThrow(/already in destination/i);
    expect(() =>
      pickForcedDestination(awaiting, "pack_video_games", COSMO_TOP5, "2026-11-28T14:00:00Z"),
    ).toThrow(/not in top five/i);

    const applied = pickForcedDestination(
      awaiting,
      "pack_music",
      COSMO_TOP5,
      "2026-11-28T14:00:00Z",
    );
    expect(applied.packId).toBe("pack_music");
    expect(applied.request.status).toBe("applied");
    expect(applied.request.toPackId).toBe("pack_music");
    expect(applied.request.appliedAt).toBe("2026-11-28T14:00:00Z");
  });
});

describe("Switch timeline & copy guards", () => {
  it("logs approved and forced switches without leaking destination at force-time and omits denied requests", () => {
    const records: SwitchRequest[] = [
      {
        id: "r-pending",
        studentId: STUDENT_ID,
        kind: "student_request",
        fromPackId: "pack_space",
        toPackId: "pack_animals",
        status: "pending",
        scheduledFor: null,
        decidedAt: null,
        createdAt: "2026-11-28T10:00:00Z",
      },
      {
        id: "r-denied",
        studentId: STUDENT_ID,
        kind: "student_request",
        fromPackId: "pack_space",
        toPackId: "pack_cooking",
        status: "denied",
        scheduledFor: null,
        decidedAt: "2026-11-28T10:05:00Z",
        createdAt: "2026-11-28T10:01:00Z",
      },
      {
        id: "r-approved",
        studentId: STUDENT_ID,
        kind: "student_request",
        fromPackId: "pack_space",
        toPackId: "pack_animals",
        status: "approved",
        scheduledFor: "next_session",
        decidedAt: "2026-11-28T10:10:00Z",
        createdAt: "2026-11-28T10:06:00Z",
      },
      {
        id: "r-force-open",
        studentId: STUDENT_ID,
        kind: "teacher_force",
        fromPackId: "pack_animals",
        toPackId: null,
        status: "awaiting_pick",
        scheduledFor: "next_boundary",
        decidedAt: "2026-11-28T10:15:00Z",
        createdAt: "2026-11-28T10:15:00Z",
      },
      {
        id: "r-force-done",
        studentId: STUDENT_ID,
        kind: "teacher_force",
        fromPackId: "pack_space",
        toPackId: "pack_music",
        status: "applied",
        scheduledFor: null,
        decidedAt: "2026-11-28T10:20:00Z",
        appliedAt: "2026-11-28T10:25:00Z",
        createdAt: "2026-11-28T10:20:00Z",
      },
    ];

    const timeline = buildSwitchTimeline(records, { [STUDENT_ID]: "Cosmo" });
    expect(timeline.map((e) => [e.id, e.kind, e.destinationPackId])).toEqual([
      ["r-force-done:force_applied", "teacher_force_applied", "pack_music"],
      ["r-force-done:force_started", "teacher_force_started", null],
      ["r-force-open:force_started", "teacher_force_started", null],
      ["r-approved:approved", "student_request_approved", "pack_animals"],
    ]);
  });

  it("formats exact v4 deny copy and catches forbidden student copy without false-positiving Traveler Star", () => {
    expect(denyCopyForPack("pack_space")).toBe(
      "Your teacher said not now. You are still on Space. You can ask again.",
    );
    expect(FORBIDDEN_STUDENT_COPY_RE.test("Adjacent interest")).toBe(true);
    expect(FORBIDDEN_STUDENT_COPY_RE.test("non-adjacent node")).toBe(true);
    expect(FORBIDDEN_STUDENT_COPY_RE.test("not next to Space")).toBe(true);
    expect(FORBIDDEN_STUDENT_COPY_RE.test("Galaxy map")).toBe(true);
    expect(FORBIDDEN_STUDENT_COPY_RE.test("Ready to travel")).toBe(true);
    expect(FORBIDDEN_STUDENT_COPY_RE.test("Travel to Ocean")).toBe(true);
    expect(FORBIDDEN_STUDENT_COPY_RE.test("Traveler Star")).toBe(false);
  });
});

describe("Payload validators & error mapping", () => {
  it("validates student switch submit payloads strictly", () => {
    expect(
      validateSwitchSubmitPayload({
        studentId: STUDENT_ID,
        toPackId: "pack_animals",
      }),
    ).toEqual({
      ok: true,
      data: { studentId: STUDENT_ID, toPackId: "pack_animals" },
    });

    expect(
      validateSwitchSubmitPayload({ studentId: "bad", toPackId: "pack_animals" })
        .ok,
    ).toBe(false);
    expect(
      validateSwitchSubmitPayload({ studentId: STUDENT_ID, toPackId: "pack_nope" })
        .ok,
    ).toBe(false);
  });

  it("validates force switch and force pick payloads strictly", () => {
    expect(validateForceSwitchPayload({ studentId: STUDENT_ID })).toEqual({
      ok: true,
      data: { studentId: STUDENT_ID },
    });
    expect(
      validateForceSwitchPayload({ studentId: STUDENT_ID, toPackId: "pack_animals" }).ok,
    ).toBe(false);
    expect(
      validateForceSwitchPayload({ studentId: STUDENT_ID, reason: "nope" }).ok,
    ).toBe(false);

    expect(
      validateForcePickPayload({ studentId: STUDENT_ID, toPackId: "pack_music" }),
    ).toEqual({
      ok: true,
      data: { studentId: STUDENT_ID, toPackId: "pack_music" },
    });
    expect(
      validateForcePickPayload({ studentId: STUDENT_ID, toPackId: "pack_bad" }).ok,
    ).toBe(false);
  });

  it("validates teacher decision payloads strictly without a reason field", () => {
    expect(validateSwitchDecisionPayload({ decision: "approved" })).toEqual({
      ok: true,
      data: { decision: "approved" },
    });
    expect(validateSwitchDecisionPayload({ decision: "denied" })).toEqual({
      ok: true,
      data: { decision: "denied" },
    });
    expect(
      validateSwitchDecisionPayload({ decision: "approved", reason: "nope" }).ok,
    ).toBe(false);
    expect(validateSwitchDecisionPayload({ decision: "switch_now" }).ok).toBe(
      false,
    );
  });

  it("maps DB/RPC error codes to deterministic HTTP statuses", () => {
    expect(classifySwitchError({ code: "23505" })).toEqual({
      status: 409,
      body: { error: "SWITCH_ALREADY_OPEN" },
    });
    expect(classifySwitchError({ code: "40001" })).toEqual({
      status: 409,
      body: { error: "VERSION_CONFLICT" },
    });
    expect(
      classifySwitchError({ message: "credits below target" }),
    ).toEqual({
      status: 400,
      body: { error: "CREDITS_BELOW_TARGET" },
    });
    expect(
      classifySwitchError({ message: "no force awaiting pick" }),
    ).toEqual({
      status: 409,
      body: { error: "NO_FORCE_AWAITING_PICK" },
    });
    expect(
      classifySwitchError({ message: "destination pack is not in top five interests" }),
    ).toEqual({
      status: 400,
      body: { error: "NOT_IN_TOP_FIVE" },
    });
    expect(
      classifySwitchError({ message: "already in destination pack" }),
    ).toEqual({
      status: 400,
      body: { error: "ALREADY_IN_PACK" },
    });
    expect(classifySwitchError({ message: "student not on this class" })).toEqual({
      status: 404,
      body: { error: "STUDENT_NOT_FOUND" },
    });
  });
});
