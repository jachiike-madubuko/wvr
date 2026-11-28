import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  RequestControl,
  TrophyBagPanel,
} from "@/components/student-path/TrophyBagPanel";
import type { StudentCollectibleRecord } from "@/lib/collectibles/catalog";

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

describe("TrophyBagPanel (v4 locked)", () => {
  it("renders 5 slot headings in exact order, slot counts, rule line, and 3 capes", () => {
    const html = renderToStaticMarkup(
      createElement(TrophyBagPanel, {
        studentId: "dddddddd-dddd-4ddd-8ddd-dddddddddd04",
        firstName: "Cosmo",
        packId: "pack_space",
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

    expect(html).toContain("Social Cape · Red");
    expect(html).toContain("Social Cape · Gold");
    expect(html).toContain("Social Cape · Teal");
  });

  it("renders non-interactive tiles (no buttons or tabindex) and only draws equipped items on the avatar rig", () => {
    const html = renderToStaticMarkup(
      createElement(TrophyBagPanel, {
        studentId: "dddddddd-dddd-4ddd-8ddd-dddddddddd04",
        firstName: "Cosmo",
        packId: "pack_space",
        records: COSMO_RECORDS,
        switchState: { active: null, lastDenied: null },
        submittingSwitch: false,
        onAskSwitch: () => {},
      }),
    );

    expect(html).toContain("Avatar · what you wear now");
    expect(html.match(/data-status=/g)).toHaveLength(10);
    // Tiles must not have tabindex, button elements, or data-equipped-item inside the bag grid
    const bagSection = html.slice(html.indexOf('aria-label="Trophy Bag"'));
    expect(bagSection).not.toContain("<button");
    expect(bagSection).not.toContain("tabindex=");
    expect(bagSection).not.toContain("data-equipped-item=");

    // Avatar rig contains ONLY equipped items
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

describe("RequestControl", () => {
  const cosmoTop5 = [
    "pack_space",
    "pack_animals",
    "pack_cooking",
    "pack_music",
    "pack_fashion",
  ] as const;

  it("renders 4 skinned Top-5 Ask buttons with high-contrast chips and disabled outside-Top-5 option when idle", () => {
    const html = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...cosmoTop5],
        switchState: { active: null, lastDenied: null },
        submitting: false,
        onAsk: () => {},
      }),
    );

    expect(html.match(/data-ask-switch-pack=/g)).toHaveLength(4);
    expect(html).toContain("Move to Animals");
    expect(html).toContain("Move to Cooking");
    expect(html).toContain("Move to Music");
    expect(html).toContain("Move to Fashion");
    expect(html).toContain("wv-skin-pack_animals");
    expect(html).toContain("wv-skin-pack_fashion");
    expect(html).toContain("rgba(6, 12, 24, 0.92)");
    expect(html).toContain("Today&#x27;s work: Space packet");
    expect(html).toContain("Pick from your Top 5. You stay on Space for now");
    expect(html).toContain("Video Games · Not in Top 5");
    expect(html).toContain("disabled");
  });

  it("renders flat disabled pills without destination skin for pending and approved states", () => {
    const pendingHtml = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...cosmoTop5],
        switchState: {
          active: {
            id: "req-1",
            studentId: "s-1",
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
    expect(pendingHtml).toContain("disabled");
    expect(pendingHtml).not.toContain("wv-skin-pack_animals");

    const approvedHtml = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...cosmoTop5],
        switchState: {
          active: {
            id: "req-1",
            studentId: "s-1",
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
    expect(approvedHtml).toContain("disabled");
    expect(approvedHtml).not.toContain("wv-skin-pack_animals");
  });

  it("allows asking again immediately after a deny", () => {
    const deniedHtml = renderToStaticMarkup(
      createElement(RequestControl, {
        packId: "pack_space",
        topInterests: [...cosmoTop5],
        switchState: {
          active: null,
          lastDenied: {
            id: "req-1",
            studentId: "s-1",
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

    expect(deniedHtml).toContain("Move to Animals");
    expect(deniedHtml).toContain("can ask again");
  });
});
