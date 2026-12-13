import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  RequestControl,
  TrophyBagPanel,
} from "@/components/student-path/TrophyBagPanel";
import type { StudentCollectibleRecord } from "@/lib/collectibles/catalog";
import { FORBIDDEN_STUDENT_COPY_RE } from "@/lib/switch-requests/model";

const COSMO_RECORDS: StudentCollectibleRecord[] = [
  {
    itemId: "helmet_01",
    variant: "",
    slot: "head",
    equipped: true,
    milestoneId: "m1",
    recallNote: "Mastered 10s addition",
    unlockedAt: "2026-11-27T00:00:00Z",
  },
  {
    itemId: "visor_comeback",
    variant: "",
    slot: "head",
    equipped: false,
    milestoneId: "m2",
    recallNote: "Kept going after 3 misses",
    unlockedAt: "2026-11-27T00:01:00Z",
  },
  {
    itemId: "cape_social",
    variant: "red",
    slot: "back",
    equipped: true,
    milestoneId: "m3",
    recallNote: "Put spaceflight events in order",
    unlockedAt: "2026-11-27T00:02:00Z",
  },
  {
    itemId: "cape_social",
    variant: "gold",
    slot: "back",
    equipped: false,
    milestoneId: "m4",
    recallNote: "Matched landmarks to their countries",
    unlockedAt: "2026-11-27T00:03:00Z",
  },
  {
    itemId: "cape_social",
    variant: "teal",
    slot: "back",
    equipped: false,
    milestoneId: "m5",
    recallNote: "Put a day of school in time order",
    unlockedAt: "2026-11-27T00:04:00Z",
  },
  {
    itemId: "badge_science",
    variant: "",
    slot: "body",
    equipped: true,
    milestoneId: "m6",
    recallNote: "Matched the planets to their names",
    unlockedAt: "2026-11-27T00:05:00Z",
  },
  {
    itemId: "boots_streak",
    variant: "",
    slot: "feet",
    equipped: false,
    milestoneId: "m7",
    recallNote: "Answered 3 in a row on the first try",
    unlockedAt: "2026-11-27T00:06:00Z",
  },
];

const COSMO_TOP5 = [
  "pack_space",
  "pack_animals",
  "pack_cooking",
  "pack_music",
  "pack_fashion",
] as const;

describe("TrophyBagPanel (v4 locked + condensed copy)", () => {
  it("renders 5 slot headings in exact order, slot counts, rule line, and 3 capes", () => {
    const html = renderToStaticMarkup(
      createElement(TrophyBagPanel, {
        studentId: "dddddddd-dddd-4ddd-8ddd-dddddddddd04",
        firstName: "Cosmo",
        packId: "pack_space",
        topInterests: [...COSMO_TOP5],
        credits: 4,
        records: COSMO_RECORDS,
        switchState: { active: null, lastDenied: null },
        submittingSwitch: false,
        onAskSwitch: () => {},
      }),
    );

    const headIdx = html.indexOf("Head");
    const backIdx = html.indexOf("Back (capes)");
    const bodyIdx = html.indexOf("Body");
    const feetIdx = html.indexOf("Feet");
    const handsIdx = html.indexOf("Hands");
    expect(headIdx).toBeGreaterThan(-1);
    expect(backIdx).toBeGreaterThan(headIdx);
    expect(bodyIdx).toBeGreaterThan(backIdx);
    expect(feetIdx).toBeGreaterThan(bodyIdx);
    expect(handsIdx).toBeGreaterThan(feetIdx);

    expect(html).toContain("2 owned · 1 equipped");
    expect(html).toContain("3 owned · 1 equipped");
    expect(html).toContain("1 owned · 1 equipped");
    expect(html).toContain("1 owned · none equipped");
    expect(html).toContain("none owned yet");
    expect(html).toContain("Only one per slot is equipped at a time.");
    expect(html).not.toContain("You can own more than one item for a slot.");

    expect(html).toContain("Social Cape · Red");
    expect(html).toContain("Social Cape · Gold");
    expect(html).toContain("Social Cape · Teal");
    expect(FORBIDDEN_STUDENT_COPY_RE.test(html)).toBe(false);
  });

  it("renders non-interactive tiles (no buttons or tabindex) and only draws equipped items on the avatar rig", () => {
    const html = renderToStaticMarkup(
      createElement(TrophyBagPanel, {
        studentId: "dddddddd-dddd-4ddd-8ddd-dddddddddd04",
        firstName: "Cosmo",
        packId: "pack_space",
        topInterests: [...COSMO_TOP5],
        credits: 4,
        records: COSMO_RECORDS,
        switchState: { active: null, lastDenied: null },
        submittingSwitch: false,
        onAskSwitch: () => {},
      }),
    );

    expect(html).toContain("Avatar · what you wear now");
    expect(html.match(/data-status=/g)).toHaveLength(10);
    const bagSection = html.slice(html.indexOf('aria-label="Trophy Bag"'));
    expect(bagSection).not.toContain("<button");
    expect(bagSection).not.toContain("tabindex=");
    expect(bagSection).not.toContain("data-equipped-item=");

    const rigSection = html.slice(0, html.indexOf('aria-label="Trophy Bag"'));
    expect(rigSection).toContain('data-equipped-item="helmet_01"');
    expect(rigSection).toContain('data-equipped-item="cape_social:red"');
    expect(rigSection).toContain('data-equipped-item="badge_science"');
    expect(rigSection).not.toContain('data-equipped-item="visor_comeback"');
    expect(rigSection).not.toContain('data-equipped-item="cape_social:gold"');
    expect(rigSection).not.toContain('data-equipped-item="cape_social:teal"');
    expect(rigSection).not.toContain('data-equipped-item="boots_streak"');
  });
});

describe("RequestControl (WVR-252 hybrid states a-h)", () => {
  it("state (a) locked below target: inline credit bar, 0 request buttons, 4 clearly non-pressable cards", () => {
    const html = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...COSMO_TOP5],
        credits: 4,
        switchState: { active: null, lastDenied: null },
        submitting: false,
        onAsk: () => {},
      }),
    );

    expect(html).toContain("Your top five");
    expect(html).toContain("4 of 10 credits");
    expect(html).toContain("<progress");
    expect(html).toContain("Fixture");
    expect(html).not.toContain("data-ask-switch-pack=");
    expect(html).not.toContain("<button");
    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain("Locked · credits");
    expect(html).toContain("Today&#x27;s work: Space packet");
    expect(html).not.toContain("Outside Top 5");
    expect(FORBIDDEN_STUDENT_COPY_RE.test(html)).toBe(false);
  });

  it("state (b) ready at target: 4 skinned Ask buttons with >=14.6:1 chips and no slop subheader", () => {
    const html = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...COSMO_TOP5],
        credits: 10,
        switchState: { active: null, lastDenied: null },
        submitting: false,
        onAsk: () => {},
      }),
    );

    expect(html.match(/data-ask-switch-pack=/g)).toHaveLength(4);
    expect(html).toContain("Ask to switch to Animals");
    expect(html).toContain("Ask to switch to Cooking");
    expect(html).toContain("Ask to switch to Music");
    expect(html).toContain("Ask to switch to Fashion");
    expect(html).toContain("wv-skin-pack_animals");
    expect(html).toContain("wv-skin-pack_fashion");
    expect(html).toContain("rgba(6, 12, 24, 0.92)");
    expect(html).not.toContain("Pick from your Top 5.");
    expect(FORBIDDEN_STUDENT_COPY_RE.test(html)).toBe(false);
  });

  it("states (c) pending & (d) scheduled: flat non-pressable cards without destination skins", () => {
    const pendingHtml = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...COSMO_TOP5],
        credits: 10,
        switchState: {
          active: {
            id: "req-1",
            studentId: "s-1",
            kind: "student_request",
            fromPackId: "pack_space",
            toPackId: "pack_animals",
            status: "pending",
            scheduledFor: null,
            decidedAt: null,
          },
          lastDenied: null,
        },
        submitting: false,
        onAsk: () => {},
      }),
    );

    expect(pendingHtml).toContain("Request sent · waiting");
    expect(pendingHtml).toContain("Requested");
    expect(pendingHtml).not.toContain("<button");
    expect(pendingHtml).not.toContain("wv-skin-pack_animals");
    expect(FORBIDDEN_STUDENT_COPY_RE.test(pendingHtml)).toBe(false);

    const approvedHtml = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...COSMO_TOP5],
        credits: 10,
        switchState: {
          active: {
            id: "req-1",
            studentId: "s-1",
            kind: "student_request",
            fromPackId: "pack_space",
            toPackId: "pack_animals",
            status: "approved",
            scheduledFor: "next_session",
            decidedAt: "2026-11-27T18:00:00Z",
          },
          lastDenied: null,
        },
        submitting: false,
        onAsk: () => {},
      }),
    );

    expect(approvedHtml).toContain("Approved, not applied yet");
    expect(approvedHtml).toContain("Approved · starts later");
    expect(approvedHtml).not.toContain("<button");
    expect(approvedHtml).not.toContain("wv-skin-pack_animals");
    expect(FORBIDDEN_STUDENT_COPY_RE.test(approvedHtml)).toBe(false);
  });

  it("state (e) denied: exact v4 deny line and cards return immediately", () => {
    const deniedHtml = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...COSMO_TOP5],
        credits: 10,
        switchState: {
          active: null,
          lastDenied: {
            id: "req-1",
            studentId: "s-1",
            kind: "student_request",
            fromPackId: "pack_space",
            toPackId: "pack_animals",
            status: "denied",
            scheduledFor: null,
            decidedAt: "2026-11-27T18:00:00Z",
          },
        },
        submitting: false,
        onAsk: () => {},
      }),
    );

    expect(deniedHtml).toContain("Ask to switch to Animals");
    expect(deniedHtml).toContain(
      "Your teacher said not now. You are still on Space. You can ask again.",
    );
    expect(deniedHtml).not.toContain("Requested");
    expect(FORBIDDEN_STUDENT_COPY_RE.test(deniedHtml)).toBe(false);
  });

  it("states (f) force-coming, (g) awaiting_pick (no preselect), and (h) applied carry-over", () => {
    const comingHtml = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...COSMO_TOP5],
        credits: 4,
        switchState: {
          active: {
            id: "req-f",
            studentId: "s-1",
            kind: "teacher_force",
            fromPackId: "pack_space",
            toPackId: null,
            status: "scheduled",
            scheduledFor: "next_boundary",
            decidedAt: "2026-11-28T12:00:00Z",
          },
          lastDenied: null,
        },
        submitting: false,
        onAsk: () => {},
      }),
    );

    expect(comingHtml).toContain("pick your next interest");
    expect(comingHtml).not.toContain("<button");
    expect(comingHtml).not.toContain("Requested");
    expect(comingHtml).not.toContain("wv-skin-");
    expect(FORBIDDEN_STUDENT_COPY_RE.test(comingHtml)).toBe(false);

    const pickHtml = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...COSMO_TOP5],
        credits: 4,
        switchState: {
          active: {
            id: "req-f",
            studentId: "s-1",
            kind: "teacher_force",
            fromPackId: "pack_space",
            toPackId: null,
            status: "awaiting_pick",
            scheduledFor: "next_boundary",
            decidedAt: "2026-11-28T12:00:00Z",
          },
          lastDenied: null,
        },
        selectedPickId: null,
        submitting: false,
        onAsk: () => {},
        onSelectPick: () => {},
        onConfirmPick: () => {},
        onCancelPick: () => {},
      }),
    );

    expect(pickHtml).toContain("Pick your next interest");
    expect(pickHtml.match(/data-pick-switch-pack=/g)).toHaveLength(4);
    expect(pickHtml.match(/aria-pressed="false"/g)).toHaveLength(4);
    expect(pickHtml).toContain("wv-skin-pack_animals");
    expect(pickHtml).toContain("Current");
    expect(pickHtml).toContain("Fixture");
    expect(FORBIDDEN_STUDENT_COPY_RE.test(pickHtml)).toBe(false);

    const appliedHtml = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_music",
        topInterests: [...COSMO_TOP5],
        credits: 10,
        switchState: { active: null, lastDenied: null },
        appliedNotice: "Music",
        submitting: false,
        onAsk: () => {},
      }),
    );

    expect(appliedHtml).toContain("Fixture: credits carried over");
    expect(FORBIDDEN_STUDENT_COPY_RE.test(appliedHtml)).toBe(false);
  });
});
