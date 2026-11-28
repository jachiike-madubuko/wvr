import { describe, expect, it } from "vitest";
import {
  INTEREST_RING,
  PACK_RING_ORDER,
  type SwitchRequest,
  afterDeny,
  applyApproved,
  canRequest,
  classifySwitchError,
  decideRequest,
  submitRequest,
  validateSwitchDecisionPayload,
  validateSwitchSubmitPayload,
} from "@/lib/switch-requests/model";

const STUDENT_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

describe("INTEREST_RING 6-pack ring", () => {
  it("defines all 6 canonical packs with valid adjacent and non-adjacent neighbors", () => {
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
      expect(node.adjacentIds).toHaveLength(2);
      expect(node.adjacentIds).toContain(node.primaryDestinationId);
      expect(node.nonAdjacentId).not.toBe(packId);
      expect(node.adjacentIds).not.toContain(node.nonAdjacentId);
      expect(node.skinClass).toBe(`wv-skin-${packId}`);
    }

    expect(INTEREST_RING.pack_space.label).toBe("Space");
    expect(INTEREST_RING.pack_space.primaryDestinationId).toBe("pack_animals");
    expect(INTEREST_RING.pack_space.nonAdjacentId).toBe("pack_video_games");
  });
});

describe("Switch-request state machine", () => {
  it("allows adjacent requests and refuses non-adjacent or self moves", () => {
    expect(canRequest("pack_space", "pack_animals", null)).toBe(true);
    expect(canRequest("pack_space", "pack_fashion", null)).toBe(true);
    expect(canRequest("pack_space", "pack_video_games", null)).toBe(false);
    expect(canRequest("pack_space", "pack_space", null)).toBe(false);
  });

  it("refuses a second submit while pending or approved, but allows after deny", () => {
    const pending = submitRequest(STUDENT_ID, "pack_space", "pack_animals", null);
    expect(pending.status).toBe("pending");
    expect(pending.scheduledFor).toBeNull();
    expect(pending.decidedAt).toBeNull();

    expect(canRequest("pack_space", "pack_animals", pending)).toBe(false);
    expect(() =>
      submitRequest(STUDENT_ID, "pack_space", "pack_animals", pending),
    ).toThrow(/request not allowed/i);

    const approved = decideRequest(pending, "approved", "2026-11-27T18:00:00Z");
    expect(approved.status).toBe("approved");
    expect(approved.scheduledFor).toBe("next_session");
    expect(canRequest("pack_space", "pack_animals", approved)).toBe(false);

    const denied = decideRequest(pending, "denied", "2026-11-27T18:01:00Z");
    expect(denied.status).toBe("denied");
    expect(denied.scheduledFor).toBeNull();
    expect(afterDeny(denied)).toBeNull();
    expect(canRequest("pack_space", "pack_animals", afterDeny(denied))).toBe(true);
  });

  it("approve does not change current pack until applyApproved, and denied never applies", () => {
    const req = submitRequest(STUDENT_ID, "pack_space", "pack_animals", null);
    const approved = decideRequest(req, "approved", "2026-11-27T18:00:00Z");

    // Before apply-at-boundary, student stays on pack_space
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
      classifySwitchError({ message: "destination pack is not adjacent" }),
    ).toEqual({
      status: 400,
      body: { error: "NOT_ADJACENT" },
    });
    expect(classifySwitchError({ message: "student not on this class" })).toEqual({
      status: 404,
      body: { error: "STUDENT_NOT_FOUND" },
    });
  });
});
