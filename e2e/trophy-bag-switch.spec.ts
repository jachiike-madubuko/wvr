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

const FORBIDDEN_STUDENT_COPY_RE =
  /\b(?:non-adjacent|adjacent|not next to|galaxy map|ready to travel|travel)\b/i;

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

test.describe("WVR-252 top-five switch, credit gate, force pick, and Trophy Bag @1280", () => {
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

  test("inline credit bar, locked non-pressable cards, v5 skins (>=14.6:1), fold <=800, and read-only 5-slot bag", async ({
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

    // AC-1 & AC-5: First-name-only, zero guard-list names, zero forbidden copy, zero PII inputs
    const mainText = await page.locator("main").innerText();
    expect(mainText).toContain("Cosmo");
    for (const guardName of GUARD_LIST_NAMES) {
      expect(mainText).not.toContain(guardName);
    }
    expect(FORBIDDEN_STUDENT_COPY_RE.test(mainText)).toBe(false);
    await expect(
      page.locator('input[type="password"], input[type="email"]'),
    ).toHaveCount(0);

    // AC-3 & AC-6: Header + inline credit bar share the same row, locked cards non-pressable above fold
    const heading = page.getByTestId("top-five-heading");
    const creditBar = page.getByTestId("credit-bar-inline");
    await expect(heading).toHaveText("Your top five");
    await expect(creditBar).toContainText("4 of 10 credits");
    const hBox = (await heading.boundingBox())!;
    const cBox = (await creditBar.boundingBox())!;
    expect(Math.abs(hBox.y - cBox.y)).toBeLessThan(20);

    await expect(page.locator("[data-ask-switch-pack]")).toHaveCount(0);
    for (const packId of ["pack_animals", "pack_cooking", "pack_music", "pack_fashion"]) {
      const lockedCard = page.getByTestId(`locked-switch-${packId}`);
      await expect(lockedCard).toBeVisible();
      await expect(lockedCard).toHaveAttribute("aria-disabled", "true");
    }

    // Locked label chip contrast >= 10:1 (far clearer than 4.65:1)
    const lockedChip = page.getByTestId("locked-switch-chip-pack_animals");
    const lockedColors = await lockedChip.evaluate((el) => {
      const s = getComputedStyle(el);
      const parse = (str: string) => {
        const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
      };
      return { fg: parse(s.color), bg: parse(s.backgroundColor) };
    });
    const lFg = luminance(lockedColors.fg[0]!, lockedColors.fg[1]!, lockedColors.fg[2]!);
    const lBg = luminance(lockedColors.bg[0]!, lockedColors.bg[1]!, lockedColors.bg[2]!);
    expect((Math.max(lFg, lBg) + 0.05) / (Math.min(lFg, lBg) + 0.05)).toBeGreaterThanOrEqual(10);

    const switchCard = page.getByTestId("switch-request-card");
    const switchBox = (await switchCard.boundingBox())!;
    expect(switchBox.y + switchBox.height).toBeLessThanOrEqual(800);

    const avatarCard = page.getByTestId("avatar-wear-now");
    await expect(avatarCard).toBeVisible();
    await expect(avatarCard).toContainText("Avatar · what you wear now");
    const avatarBox = (await avatarCard.boundingBox())!;
    expect(avatarBox.y + avatarBox.height).toBeLessThanOrEqual(800);

    // AC-3..AC-5 Trophy Bag v4 invariants
    const bag = page.getByTestId("trophy-bag-grid");
    await expect(bag).toContainText("Only one per slot is equipped at a time.");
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
    await expect(bag.locator("[data-status]")).toHaveCount(10);
    await expect(bag.locator("[data-status] button")).toHaveCount(0);
    await expect(bag.locator("[data-status][tabindex]")).toHaveCount(0);

    // Unlock credits via live demo controls (+2 cr -> 6/10, then Set 10 cr -> 10/10) -> state (b) ready
    const addRes = page.waitForResponse(
      (r) => r.url().includes("/api/demo") && r.request().method() === "POST",
    );
    await page.getByTestId("demo-add-credits").click();
    await expect(page.getByTestId("credit-bar-inline")).toContainText("6 of 10 credits");
    expect((await addRes).status()).toBe(200);

    const fillRes = page.waitForResponse(
      (r) => r.url().includes("/api/demo") && r.request().method() === "POST",
    );
    await page.getByTestId("demo-fill-credits").click();
    await expect(page.getByTestId("credit-bar-inline")).toContainText("10 of 10 credits");
    expect((await fillRes).status()).toBe(200);
    await expect(page.locator("[data-ask-switch-pack]")).toHaveCount(4);
    await expect(page.getByTestId("ask-switch-pack_animals")).toContainText(
      "Ask to switch to Animals",
    );
    const readyBox = (await page.getByTestId("switch-request-card").boundingBox())!;
    expect(readyBox.y + readyBox.height).toBeLessThanOrEqual(800);

    const chip = page.getByTestId("ask-switch-chip-pack_animals");
    const contrast = await chip.evaluate((el) => {
      const style = getComputedStyle(el);
      const bgMatch = style.backgroundColor.match(
        /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/,
      );
      if (!bgMatch) return null;
      return {
        r: Number(bgMatch[1]),
        g: Number(bgMatch[2]),
        b: Number(bgMatch[3]),
        a: bgMatch[4] !== undefined ? Number(bgMatch[4]) : 1,
      };
    });
    expect(contrast).not.toBeNull();
    const { r, g, b, a } = contrast!;
    const blendedL = luminance(
      r * a + 255 * (1 - a),
      g * a + 255 * (1 - a),
      b * a + 255 * (1 - a),
    );
    const whiteL = luminance(255, 255, 255);
    expect((whiteL + 0.05) / (blendedL + 0.05)).toBeGreaterThanOrEqual(14.6);

    expect(pageErrors).toEqual([]);
  });

  test("request, approve-later, deny-and-ask-again, and timeline rules", async ({
    page,
    request,
  }) => {
    test.setTimeout(90_000);
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await request.post("/api/demo", {
      data: { action: "reset", profile: "sales_walkthrough" },
    });
    const room = (await (await request.get("/api/room")).json()) as {
      students: { id: string; firstName: string }[];
    };
    const cosmoId = room.students.find((s) => s.firstName === "Cosmo")!.id;
    await request.post("/api/demo", {
      data: { action: "set_credits", studentId: cosmoId, credits: 10 },
    });

    // 1. Cosmo submits Top-5 request (Space -> Animals) -> state (c) pending
    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();

    const submitRes = page.waitForResponse(
      (r) => r.url().includes("/switch-request") && r.request().method() === "POST",
    );
    await page.getByTestId("ask-switch-pack_animals").click();
    expect((await submitRes).status()).toBe(201);

    await expect(page.getByTestId("switch-state-pending")).toContainText(
      "Request sent · waiting",
    );
    await expect(page.locator("[data-ask-switch-pack]")).toHaveCount(0);
    const pendingBox = (await page.getByTestId("switch-request-card").boundingBox())!;
    expect(pendingBox.y + pendingBox.height).toBeLessThanOrEqual(800);

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("switch-state-pending")).toBeVisible();

    // 2. Teacher Galaxy Home badge -> Escape keeps pending -> Approve schedules without moving
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const headerBadge = page.getByTestId(`header-switch-badge-${cosmoId}`);
    await expect(headerBadge).toBeVisible();
    await headerBadge.click();

    const modal = page.getByTestId("switch-approval-modal");
    await expect(modal).toBeVisible();
    await expect(modal).toContainText("Switch request from Cosmo");
    await expect(modal.locator("input, textarea")).toHaveCount(0);
    await expect(modal).not.toContainText(/switch now/i);

    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);
    await expect(headerBadge).toBeVisible();

    await headerBadge.click();
    const approveRes = page.waitForResponse(
      (r) =>
        r.url().includes("/api/room/switch-requests/") &&
        r.request().method() === "POST",
    );
    await page.getByTestId("switch-modal-approve").click();
    expect((await approveRes).status()).toBe(200);
    await expect(headerBadge).toHaveCount(0);

    // Timeline logs approved switch
    await page.getByTestId("switch-timeline-toggle").click();
    await expect(page.getByTestId("switch-timeline")).toContainText(
      "Cosmo · Approved switch to Animals",
    );

    // 3. Student state (d) scheduled -> boundary apply moves Cosmo to Animals & carries credits over
    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("switch-state-approved")).toContainText(
      "Approved, not applied yet",
    );
    const schedBox = (await page.getByTestId("switch-request-card").boundingBox())!;
    expect(schedBox.y + schedBox.height).toBeLessThanOrEqual(800);

    const boundaryRes = await request.post(
      "/api/room/switch-requests/apply-boundary",
      { data: { studentId: cosmoId } },
    );
    expect(boundaryRes.ok()).toBe(true);

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("todays-work-line")).toContainText(
      "Today's work: Animals packet",
    );
    await expect(page.getByTestId("credit-bar-inline")).toContainText("10 of 10 credits");

    // 4. Deny loop: ask Cooking -> Deny -> boundary does NOT move -> exact v4 deny line -> re-ask -> no deny in timeline
    const askCookingRes = page.waitForResponse(
      (r) => r.url().includes("/switch-request") && r.request().method() === "POST",
    );
    await page.getByTestId("ask-switch-pack_cooking").click();
    expect((await askCookingRes).status()).toBe(201);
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

    await request.post("/api/room/switch-requests/apply-boundary", {
      data: { studentId: cosmoId },
    });

    await page.getByTestId("switch-timeline-toggle").click();
    await expect(page.getByTestId("switch-timeline")).not.toContainText("Cooking");

    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("switch-state-denied")).toHaveText(
      "Your teacher said not now. You are still on Animals. You can ask again.",
    );
    await expect(page.getByTestId("ask-switch-pack_cooking")).toBeVisible();
    const denyBox = (await page.getByTestId("switch-request-card").boundingBox())!;
    expect(denyBox.y + denyBox.height).toBeLessThanOrEqual(800);

    expect(pageErrors).toEqual([]);
  });

  test("teacher force switch reuses skinned grid with nothing pre-selected and logs destination only after pick", async ({
    page,
    request,
  }) => {
    test.setTimeout(90_000);
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await request.post("/api/demo", {
      data: { action: "reset", profile: "sales_walkthrough" },
    });
    const room = (await (await request.get("/api/room")).json()) as {
      students: { id: string; firstName: string }[];
    };
    const cosmoId = room.students.find((s) => s.firstName === "Cosmo")!.id;

    // 1. Teacher triggers Force switch from Cosmo's profile (no destination picker, no reason)
    await page.goto(`/students/${cosmoId}`, { waitUntil: "domcontentloaded" });
    await page.getByTestId("profile-force-switch").click();
    const forceModal = page.getByTestId("force-switch-modal");
    await expect(forceModal).toBeVisible();
    await expect(forceModal.locator("input, textarea, select")).toHaveCount(0);
    const forceRes = page.waitForResponse(
      (r) => r.url().includes("/switch-requests/force") && r.request().method() === "POST",
    );
    await page.getByTestId("force-modal-confirm").click();
    expect((await forceRes).status()).toBe(201);

    // Timeline on Galaxy Home shows force-started with NO destination
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByTestId("switch-timeline-toggle").click();
    const forceStartedEntry = page
      .getByTestId("switch-timeline")
      .locator('[data-timeline-kind="teacher_force_started"]');
    await expect(forceStartedEntry).toContainText("Cosmo · Forced switch started");
    await expect(forceStartedEntry).not.toContainText(/Animals|Cooking|Music|Fashion/);

    // 2. Student state (f) force-coming -> still on Space, no destination named, fold <= 800
    await page.goto(`/s/demo-space-lesson?student=${cosmoId}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("student-tab-trophy-bag").click();
    await expect(page.getByTestId("switch-state-force-coming")).toBeVisible();
    await expect(page.getByTestId("todays-work-line")).toContainText(
      "Today's work: Space packet",
    );
    const comingBox = (await page.getByTestId("switch-request-card").boundingBox())!;
    expect(comingBox.y + comingBox.height).toBeLessThanOrEqual(800);

    // 3. Boundary hook -> state (g) awaiting_pick on same skinned grid with nothing pre-selected
    await request.post("/api/room/switch-requests/apply-boundary", {
      data: { studentId: cosmoId },
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByTestId("student-tab-trophy-bag").click();

    await expect(page.getByTestId("top-five-heading")).toHaveText(
      "Pick your next interest",
    );
    const pickButtons = page.locator("[data-pick-switch-pack]");
    await expect(pickButtons).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await expect(pickButtons.nth(i)).toHaveAttribute("aria-pressed", "false");
    }
    const pickBox = (await page.getByTestId("switch-request-card").boundingBox())!;
    expect(pickBox.y + pickBox.height).toBeLessThanOrEqual(800);

    // Cancel clears selection
    await page.getByTestId("pick-switch-pack_cooking").click();
    await expect(page.getByTestId("pick-switch-pack_cooking")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByTestId("force-pick-cancel").click();
    await expect(page.getByTestId("pick-switch-pack_cooking")).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    // Tab switch clears any unsaved pick selection (R-7)
    await page.getByTestId("pick-switch-pack_cooking").click();
    await expect(page.getByTestId("pick-switch-pack_cooking")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByTestId("student-tab-blocks").click();
    await page.getByTestId("student-tab-trophy-bag").click();
    for (let i = 0; i < 4; i++) {
      await expect(pickButtons.nth(i)).toHaveAttribute("aria-pressed", "false");
    }

    // Pick Music + Confirm -> state (h) applied
    await page.getByTestId("pick-switch-pack_music").click();
    const confirmRes = page.waitForResponse(
      (r) => r.url().includes("/switch-pick") && r.request().method() === "POST",
    );
    await page.getByTestId("force-pick-confirm").click();
    expect((await confirmRes).status()).toBe(200);

    await expect(page.getByTestId("todays-work-line")).toContainText(
      "Today's work: Music packet",
    );
    await expect(page.getByTestId("switch-state-applied")).toContainText(
      "Fixture: credits carried over",
    );
    const appliedBox = (await page.getByTestId("switch-request-card").boundingBox())!;
    expect(appliedBox.y + appliedBox.height).toBeLessThanOrEqual(800);

    // Teacher timeline now logs chosen Music after pick
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(
      page.locator(`[data-galaxy-cell="pack_music"] [data-student-id="${cosmoId}"]`),
    ).toBeVisible();
    await page.getByTestId("switch-timeline-toggle").click();
    await expect(
      page.getByTestId("switch-timeline").locator('[data-timeline-kind="teacher_force_applied"]'),
    ).toContainText("Cosmo · Picked Music (forced switch)");

    expect(pageErrors).toEqual([]);
  });

  test("Galaxy drag outlines show green for Top-5 interests and red for outside-Top-5 across varied students", async ({
    page,
    request,
  }) => {
    await request.post("/api/demo", {
      data: { action: "reset", profile: "sales_walkthrough" },
    });
    const room = (await (await request.get("/api/room")).json()) as {
      students: { id: string; firstName: string }[];
    };
    const cosmoId = room.students.find((s) => s.firstName === "Cosmo")!.id;
    const astraId = room.students.find((s) => s.firstName === "Astra")!.id;
    const pulsarId = room.students.find((s) => s.firstName === "Pulsar")!.id;

    await page.goto("/", { waitUntil: "domcontentloaded" });

    const cosmoNode = page.locator(`[data-student-id="${cosmoId}"]`);
    const cosmoBox = (await cosmoNode.boundingBox())!;
    await page.mouse.move(cosmoBox.x + cosmoBox.width / 2, cosmoBox.y + cosmoBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(cosmoBox.x + cosmoBox.width / 2 + 16, cosmoBox.y + cosmoBox.height / 2, { steps: 4 });

    await expect(page.locator('[data-galaxy-cell="pack_animals"]')).toHaveAttribute("data-drag-match", "top5");
    await expect(page.locator('[data-galaxy-cell="pack_video_games"]')).toHaveAttribute("data-drag-match", "outside");
    await expect(page.locator('[data-empty-pack-drop="pack_fashion"]')).toHaveAttribute("data-drag-match", "top5");
    await page.keyboard.press("Escape");

    const astraNode = page.locator(`[data-student-id="${astraId}"]`);
    const astraBox = (await astraNode.boundingBox())!;
    await page.mouse.move(astraBox.x + astraBox.width / 2, astraBox.y + astraBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(astraBox.x + astraBox.width / 2 + 16, astraBox.y + astraBox.height / 2, { steps: 4 });

    await expect(page.locator('[data-empty-pack-drop="pack_fashion"]')).toHaveAttribute("data-drag-match", "outside");
    await page.keyboard.press("Escape");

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
