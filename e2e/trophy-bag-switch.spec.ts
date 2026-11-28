import { expect, test } from "@playwright/test";

const BLOCK_TYPES = new Set(["image", "font", "media"]);
const BLOCK_URLS = /google-analytics|googletagmanager|segment\.|hotjar|doubleclick|posthog/;

const GUARD_LIST_NAMES = [
  "Maya",
  "Jordan",
  "Avery",
  "Riley",
  "Casey",
  "Quinn",
  "Morgan",
  "Jamie",
  "Taylor",
  "Drew",
  "Skyler",
  "Parker",
  "Cameron",
  "Rowan",
  "Nico",
  "Andre",
  "Lila",
];

function luminance(r: number, g: number, b: number): number {
  const ch = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const req = route.request();
    return BLOCK_TYPES.has(req.resourceType()) || BLOCK_URLS.test(req.url())
      ? route.abort()
      : route.continue();
  });
});

test.describe("WVR-231 trophy bag and switch loop @1280", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeAll(async ({ request }) => {
    const res = await request.post("/api/demo", {
      data: { action: "reset", profile: "sales_walkthrough" },
    });
    expect(res.ok()).toBe(true);
  });

  test.afterAll(async ({ request }) => {
    await request.post("/api/demo", {
      data: { action: "reset", profile: "sales_walkthrough" },
    });
  });

  test("Ask button and Avatar sit above the fold, chip contrast >= 14.6:1, and 5-slot bag is read-only", async ({
    page,
    request,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const room = (await (await request.get("/api/room")).json()) as {
      students: { id: string; firstName: string }[];
    };
    const cosmoId = room.students.find((s) => s.firstName === "Cosmo")!.id;

    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();

    // AC-1: First-name-only, zero guard-list names, zero PII inputs
    const mainText = await page.locator("main").innerText();
    expect(mainText).toContain("Cosmo");
    for (const guardName of GUARD_LIST_NAMES) {
      expect(mainText).not.toContain(guardName);
    }
    await expect(
      page.locator('input[type="password"], input[type="email"]'),
    ).toHaveCount(0);

    // AC-7 & D-12: Both 2x2 Top-5 Ask buttons and Avatar sit above the fold at 1280x800
    const askButtons = page.locator("[data-ask-switch-pack]");
    await expect(askButtons).toHaveCount(4);
    for (const packId of ["pack_animals", "pack_cooking", "pack_music", "pack_fashion"]) {
      const btn = page.getByTestId(`ask-switch-${packId}`);
      await expect(btn).toBeVisible();
      const box = (await btn.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(800);
    }
    const ask = page.getByTestId("ask-switch-pack_animals");
    await expect(ask).toContainText("Move to Animals");

    const outsideOpt = page.getByTestId("outside-top5-pack_video_games");
    await expect(outsideOpt).toBeDisabled();
    await expect(outsideOpt).toContainText("Video Games · Not in Top 5");

    const avatarCard = page.getByTestId("avatar-wear-now");
    await expect(avatarCard).toBeVisible();
    await expect(avatarCard).toContainText("Avatar · what you wear now");
    const avatarBox = (await avatarCard.boundingBox())!;
    expect(avatarBox.y + avatarBox.height).toBeLessThanOrEqual(800);

    // Worst-case chip contrast >= 14.6:1 over pure white
    const chip = page.getByTestId("ask-switch-chip-pack_animals");
    const contrast = await chip.evaluate((el) => {
      const style = getComputedStyle(el);
      const bgMatch = style.backgroundColor.match(
        /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/,
      );
      if (!bgMatch) return 0;
      const r = Number(bgMatch[1]);
      const g = Number(bgMatch[2]);
      const b = Number(bgMatch[3]);
      const a = bgMatch[4] !== undefined ? Number(bgMatch[4]) : 1;
      return { r, g, b, a };
    });
    expect(contrast).not.toBe(0);
    const { r, g, b, a } = contrast as { r: number; g: number; b: number; a: number };
    const blendedL = luminance(
      r * a + 255 * (1 - a),
      g * a + 255 * (1 - a),
      b * a + 255 * (1 - a),
    );
    const whiteL = luminance(255, 255, 255);
    const ratio = (whiteL + 0.05) / (blendedL + 0.05);
    expect(ratio).toBeGreaterThanOrEqual(14.6);

    // Current interest and today's work remain Space
    await expect(page.getByTestId("todays-work-line")).toContainText(
      "Today's work: Space packet",
    );

    // AC-3, AC-4, AC-5: 5 slots in exact order, counts, rule line, 3 capes, read-only tiles
    const bag = page.getByTestId("trophy-bag-grid");
    await expect(bag).toContainText(
      "You can own more than one item for a slot. Only one per slot is equipped at a time.",
    );
    const slotNames = await bag.locator("h3").allInnerTexts();
    expect(slotNames).toEqual([
      "Head",
      "Back (capes)",
      "Body",
      "Feet",
      "Hands",
    ]);
    await expect(bag).toContainText("2 owned · 1 equipped");
    await expect(bag).toContainText("3 owned · 1 equipped");
    await expect(bag).toContainText("1 owned · 1 equipped");
    await expect(bag).toContainText("1 owned · none equipped");
    await expect(bag).toContainText("none owned yet");

    await expect(bag.getByText("Social Cape · Red")).toBeVisible();
    await expect(bag.getByText("Social Cape · Gold")).toBeVisible();
    await expect(bag.getByText("Social Cape · Teal")).toBeVisible();

    const tiles = bag.locator("[data-status]");
    await expect(tiles).toHaveCount(10);
    await expect(bag.locator("[data-status] button")).toHaveCount(0);
    await expect(bag.locator("[data-status][tabindex]")).toHaveCount(0);

    // Avatar rig renders ONLY equipped items
    await expect(
      avatarCard.locator('[data-equipped-item="helmet_01"]'),
    ).toBeVisible();
    await expect(
      avatarCard.locator('[data-equipped-item="cape_social:red"]'),
    ).toBeVisible();
    await expect(
      avatarCard.locator('[data-equipped-item="badge_science"]'),
    ).toBeVisible();
    await expect(
      avatarCard.locator('[data-equipped-item="boots_streak"]'),
    ).toHaveCount(0);
    await expect(
      avatarCard.locator('[data-equipped-item="cape_social:gold"]'),
    ).toHaveCount(0);

    // Clicking a non-equipped tile does not change equipped items
    await bag.locator('[data-tile-key="cape_social:gold"]').click();
    await expect(
      avatarCard.locator('[data-equipped-item="cape_social:red"]'),
    ).toBeVisible();
    await expect(
      avatarCard.locator('[data-equipped-item="cape_social:gold"]'),
    ).toHaveCount(0);

    expect(pageErrors).toEqual([]);
  });

  test("full switch loop: submit pending -> Escape keeps pending -> approve stays put -> apply-boundary moves -> deny allows ask again", async ({
    page,
    request,
  }) => {
    test.setTimeout(90_000);
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const room = (await (await request.get("/api/room")).json()) as {
      students: { id: string; firstName: string }[];
    };
    const cosmoId = room.students.find((s) => s.firstName === "Cosmo")!.id;
    const pulsarId = room.students.find((s) => s.firstName === "Pulsar")!.id;

    // 0. Verify Top-5 variation on Pulsar (omits pack_space)
    await page.goto(`/s/demo-space-lesson?student=${pulsarId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("outside-top5-pack_space")).toBeDisabled();
    await expect(page.getByTestId("outside-top5-pack_space")).toContainText(
      "Space · Not in Top 5",
    );

    // 1. Cosmo submits Top-5 switch request (Space -> Animals)
    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("outside-top5-pack_video_games")).toBeDisabled();
    await expect(page.getByTestId("outside-top5-pack_video_games")).toContainText(
      "Video Games · Not in Top 5",
    );

    const submitRes = page.waitForResponse(
      (r) =>
        r.url().includes("/switch-request") && r.request().method() === "POST",
    );
    await page.getByTestId("ask-switch-pack_animals").click();
    expect((await submitRes).status()).toBe(201);

    const pendingPill = page.getByTestId("switch-state-pending");
    await expect(pendingPill).toBeVisible();
    await expect(pendingPill).toBeDisabled();
    await expect(pendingPill).toContainText("Request sent · waiting");
    await expect(pendingPill).not.toHaveClass(/wv-skin-/);
    await expect(page.getByTestId("todays-work-line")).toContainText(
      "Today's work: Space packet",
    );

    // Reload keeps pending & current interest; tab switch leaks no preview
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("switch-state-pending")).toBeVisible();
    await page.getByTestId("student-tab-blocks").click();
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("switch-state-pending")).toBeVisible();

    // 2. Teacher Galaxy Home shows pending badge; Escape keeps pending; Approve schedules without moving
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const headerBadge = page.getByTestId(`header-switch-badge-${cosmoId}`);
    await expect(headerBadge).toBeVisible();
    await expect(page.getByTestId(`switch-badge-${cosmoId}`)).toBeVisible();

    await headerBadge.click();
    const modal = page.getByTestId("switch-approval-modal");
    await expect(modal).toBeVisible();
    await expect(modal).toHaveAttribute("role", "dialog");
    await expect(modal).toHaveAttribute("aria-modal", "true");
    await expect(modal).toContainText("Switch request from Cosmo");
    await expect(modal).toContainText("Current");
    await expect(modal).toContainText("Space");
    await expect(modal).toContainText("Requested");
    await expect(modal).toContainText("Animals");
    await expect(modal).toContainText("does not apply immediately");
    await expect(modal.locator("input, textarea")).toHaveCount(0);
    await expect(modal).not.toContainText(/switch now|force switch/i);

    // Initial focus sits on Close, and Escape leaves request pending
    await expect(page.getByTestId("switch-modal-close")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);
    await expect(headerBadge).toBeVisible();

    // Re-open and Approve
    await headerBadge.click();
    await expect(modal).toBeVisible();
    const approveRes = page.waitForResponse(
      (r) =>
        r.url().includes("/api/room/switch-requests/") &&
        r.request().method() === "POST",
    );
    await page.getByTestId("switch-modal-approve").click();
    expect((await approveRes).status()).toBe(200);
    await expect(modal).toHaveCount(0);
    await expect(headerBadge).toHaveCount(0);
    await expect(
      page.locator(`[data-galaxy-cell="pack_space"] [data-student-id="${cosmoId}"]`),
    ).toBeVisible();

    // 3. Student still on Space with flat disabled pill across reload; Profile shows read-only status
    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();
    const approvedPill = page.getByTestId("switch-state-approved");
    await expect(approvedPill).toBeVisible();
    await expect(approvedPill).toBeDisabled();
    await expect(approvedPill).toContainText("Approved, not applied yet");
    await expect(approvedPill).not.toHaveClass(/wv-skin-/);
    await expect(page.getByTestId("todays-work-line")).toContainText(
      "Today's work: Space packet",
    );

    await page.goto(`/students/${cosmoId}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("profile-switch-status")).toContainText(
      "Moving to Animals at boundary",
    );

    // 4. Deterministic boundary apply moves Cosmo to Animals
    const boundaryRes = await request.post(
      "/api/room/switch-requests/apply-boundary",
      { data: { studentId: cosmoId } },
    );
    expect(boundaryRes.ok()).toBe(true);

    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("todays-work-line")).toContainText(
      "Today's work: Animals packet",
    );
    await expect(page.getByTestId("ask-switch-pack_cooking")).toContainText(
      "Move to Cooking",
    );

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(
      page.locator(`[data-galaxy-cell="pack_animals"] [data-student-id="${cosmoId}"]`),
    ).toBeVisible();

    // 5. Deny loop: ask for Cooking -> teacher denies -> boundary apply does NOT move -> can ask again immediately
    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();
    await page.getByTestId("ask-switch-pack_cooking").click();
    await expect(page.getByTestId("switch-state-pending")).toBeVisible();

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByTestId(`header-switch-badge-${cosmoId}`).click();
    const denyRes = page.waitForResponse(
      (r) =>
        r.url().includes("/api/room/switch-requests/") &&
        r.request().method() === "POST",
    );
    await page.getByTestId("switch-modal-deny").click();
    expect((await denyRes).status()).toBe(200);
    await expect(page.getByTestId(`header-switch-badge-${cosmoId}`)).toHaveCount(0);

    // Trigger boundary apply after deny -> Cosmo stays in Animals
    await request.post("/api/room/switch-requests/apply-boundary", {
      data: { studentId: cosmoId },
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(
      page.locator(`[data-galaxy-cell="pack_animals"] [data-student-id="${cosmoId}"]`),
    ).toBeVisible();

    // Student stays on Animals and can immediately ask again
    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("todays-work-line")).toContainText(
      "Today's work: Animals packet",
    );
    await expect(page.getByTestId("switch-request-card")).toContainText(
      "can ask again",
    );
    const reaskRes = page.waitForResponse(
      (r) =>
        r.url().includes("/switch-request") && r.request().method() === "POST",
    );
    await page.getByTestId("ask-switch-pack_cooking").click();
    expect((await reaskRes).status()).toBe(201);
    await expect(page.getByTestId("switch-state-pending")).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("Galaxy drag outlines show green for Top-5 interests and red for outside-Top-5 across varied students", async ({
    page,
    request,
  }) => {
    const room = (await (await request.get("/api/room")).json()) as {
      students: { id: string; firstName: string }[];
    };
    const cosmoId = room.students.find((s) => s.firstName === "Cosmo")!.id;
    const astraId = room.students.find((s) => s.firstName === "Astra")!.id;
    const pulsarId = room.students.find((s) => s.firstName === "Pulsar")!.id;

    await page.goto("/", { waitUntil: "domcontentloaded" });

    // 1. Drag Cosmo (omits pack_video_games, includes pack_animals & unoccupied pack_fashion)
    const cosmoNode = page.locator(`[data-student-id="${cosmoId}"]`);
    const cosmoBox = (await cosmoNode.boundingBox())!;
    await page.mouse.move(cosmoBox.x + cosmoBox.width / 2, cosmoBox.y + cosmoBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(cosmoBox.x + cosmoBox.width / 2 + 16, cosmoBox.y + cosmoBox.height / 2, { steps: 4 });

    await expect(page.locator('[data-galaxy-cell="pack_animals"]')).toHaveAttribute("data-drag-match", "top5");
    await expect(page.locator('[data-galaxy-cell="pack_video_games"]')).toHaveAttribute("data-drag-match", "outside");
    await expect(page.locator('[data-empty-pack-drop="pack_fashion"]')).toHaveAttribute("data-drag-match", "top5");
    const vgBorder = await page.locator('[data-galaxy-cell="pack_video_games"]').evaluate(
      (el) => getComputedStyle(el).borderColor,
    );
    expect(vgBorder).toContain("248, 113, 113");
    await page.keyboard.press("Escape");

    // 2. Drag Astra (omits pack_fashion -> unoccupied Fashion popover turns red)
    const astraNode = page.locator(`[data-student-id="${astraId}"]`);
    const astraBox = (await astraNode.boundingBox())!;
    await page.mouse.move(astraBox.x + astraBox.width / 2, astraBox.y + astraBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(astraBox.x + astraBox.width / 2 + 16, astraBox.y + astraBox.height / 2, { steps: 4 });

    await expect(page.locator('[data-empty-pack-drop="pack_fashion"]')).toHaveAttribute("data-drag-match", "outside");
    await page.keyboard.press("Escape");

    // 3. Drag Pulsar (omits pack_space -> occupied Space cluster turns red)
    const pulsarNode = page.locator(`[data-student-id="${pulsarId}"]`);
    const pulsarBox = (await pulsarNode.boundingBox())!;
    await page.mouse.move(pulsarBox.x + pulsarBox.width / 2, pulsarBox.y + pulsarBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(pulsarBox.x + pulsarBox.width / 2 + 16, pulsarBox.y + pulsarBox.height / 2, { steps: 4 });

    await expect(page.locator('[data-galaxy-cell="pack_space"]')).toHaveAttribute("data-drag-match", "outside");
    await page.keyboard.press("Escape");
  });
});

test("no horizontal scroll at 1024px on student Trophy Bag and teacher Galaxy Home", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  const room = (await (await request.get("/api/room")).json()) as {
    students: { id: string; firstName: string }[];
  };
  const cosmoId = room.students.find((s) => s.firstName === "Cosmo")!.id;

  await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("student-tab-trophy-bag").click();
  const studentOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(studentOverflow).toBe(false);

  await page.goto("/", { waitUntil: "domcontentloaded" });
  const teacherOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(teacherOverflow).toBe(false);
});
