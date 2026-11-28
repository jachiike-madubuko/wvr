import { describe, expect, it } from "vitest";
import {
  DEFAULT_TOP_INTERESTS,
  INTEREST_RING,
  PACK_RING_ORDER,
  type PackId,
  afterDeny,
  applyApproved,
  canRequest,
  classifySwitchError,
  decideRequest,
  isInTopInterests,
  normalizeTopInterests,
  submitRequest,
  switchOptionsForStudent,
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

describe("Switch-request state machine (Top 5)", () => {
  it("allows any of the other 4 Top-5 packs and refuses the 6th pack or self-move", () => {
    expect(canRequest("pack_space", "pack_animals", COSMO_TOP5, null)).toBe(true);
    expect(canRequest("pack_space", "pack_fashion", COSMO_TOP5, null)).toBe(true);
    expect(canRequest("pack_space", "pack_cooking", COSMO_TOP5, null)).toBe(true);
    expect(canRequest("pack_space", "pack_music", COSMO_TOP5, null)).toBe(true);
    expect(canRequest("pack_space", "pack_video_games", COSMO_TOP5, null)).toBe(false);
    expect(canRequest("pack_space", "pack_space", COSMO_TOP5, null)).toBe(false);
  });

  it("refuses a second submit while pending or approved, but allows after deny", () => {
    const pending = submitRequest(
      STUDENT_ID,
      "pack_space",
      "pack_animals",
      COSMO_TOP5,
      null,
    );
    expect(pending.status).toBe("pending");
    expect(pending.scheduledFor).toBeNull();
    expect(pending.decidedAt).toBeNull();

    expect(canRequest("pack_space", "pack_animals", COSMO_TOP5, pending)).toBe(false);
    expect(() =>
      submitRequest(STUDENT_ID, "pack_space", "pack_animals", COSMO_TOP5, pending),
    ).toThrow(/request not allowed/i);

    const approved = decideRequest(pending, "approved", "2026-11-27T18:00:00Z");
    expect(approved.status).toBe("approved");
    expect(approved.scheduledFor).toBe("next_session");
    expect(canRequest("pack_space", "pack_animals", COSMO_TOP5, approved)).toBe(false);

    const denied = decideRequest(pending, "denied", "2026-11-27T18:01:00Z");
    expect(denied.status).toBe("denied");
    expect(denied.scheduledFor).toBeNull();
    expect(afterDeny(denied)).toBeNull();
    expect(
      canRequest("pack_space", "pack_animals", COSMO_TOP5, afterDeny(denied)),
    ).toBe(true);
  });

  it("approve does not change current pack until applyApproved, and denied never applies", () => {
    const req = submitRequest(
      STUDENT_ID,
      "pack_space",
      "pack_animals",
      COSMO_TOP5,
      null,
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
