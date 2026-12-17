import { expect, test } from "@playwright/test";

const BLOCK_TYPES = new Set(["image", "font", "media"]);
const BLOCK_URLS = /google-analytics|googletagmanager|segment\.|hotjar|doubleclick|posthog/;

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const req = route.request();
    if (/youtube-nocookie\.com\/embed\//.test(req.url())) {
      return route.fulfill({ status: 200, contentType: "text/html", body: "<html><body></body></html>" });
    }
    return BLOCK_TYPES.has(req.resourceType()) || BLOCK_URLS.test(req.url())
      ? route.abort()
      : route.continue();
  });
});

test("rejects invalid capability token fail-closed", async ({ page }) => {
  await page.goto("/s/invalid-token-123", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("invalid-path-link")).toBeVisible();
  await expect(page.locator("[data-student-pick]")).toHaveCount(0);
});

test("renders 2-column Space mosaic with 3D flip activation, lazy hook iframe, and continuous lesson locks", async ({
  page,
}) => {
  test.setTimeout(60_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/s/demo-space-lesson", { waitUntil: "domcontentloaded" });

  // Zero logins/passwords on student path
  await expect(page.getByTestId("roster-picker")).toBeVisible();
  await expect(
    page.locator('input[type="password"], input[type="email"]'),
  ).toHaveCount(0);

  await page.locator('[data-student-pick="Maya"]').click();
  await page.getByTestId("student-tab-blocks").click();
  await expect(page.getByTestId("mosaic-grid")).toBeVisible();
  await expect(page.getByTestId("deck-progress")).toContainText("0 of 11 done");

  // Verify sketch order, span-2 on hook only, and zero iframes before tap
  const tiles = page.locator('[data-testid="mosaic-grid"] > button');
  await expect(tiles).toHaveCount(11);
  await expect(page.locator("iframe")).toHaveCount(0);

  const hookTile = page.locator('[data-block-id="hook"]');
  const elaTile = page.locator('[data-block-id="ela"]');
  const artTile = page.locator('[data-block-id="art"]');
  const lockedContTile = page.locator('[data-block-id="cont_equal_halves"]');

  await expect(hookTile).toHaveAttribute("data-span", "2");
  await expect(page.locator('[data-testid="mosaic-grid"] [data-span]')).toHaveCount(1);
  await expect(elaTile).toHaveAttribute("data-locked", "false");
  await expect(artTile).toHaveAttribute("data-locked", "false");
  await expect(lockedContTile).toHaveAttribute("data-locked", "true");

  // Verify 2-column reading order (non-decreasing Y, even left / odd right)
  const hookBox = await hookTile.boundingBox();
  const elaBox = await elaTile.boundingBox();
  const artBox = await artTile.boundingBox();
  expect(hookBox && elaBox && artBox).toBeTruthy();
  expect(elaBox!.y).toBeGreaterThan(hookBox!.y);
  expect(artBox!.x).toBeGreaterThan(elaBox!.x);

  // Verify masonry tile height variety and gap-free 2-column vertical packing
  const nonHookBoxes: Array<{
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }> = [];
  const tileCount = await tiles.count();
  for (let i = 0; i < tileCount; i++) {
    const tile = tiles.nth(i);
    const id = await tile.getAttribute("data-block-id");
    const span = await tile.getAttribute("data-span");
    const declaredHeight = Number(await tile.getAttribute("data-tile-height"));
    const tileBox = await tile.boundingBox();
    expect(tileBox).not.toBeNull();
    expect(declaredHeight).toBeGreaterThanOrEqual(136);
    expect(declaredHeight).toBeLessThanOrEqual(236);
    expect(declaredHeight % 4).toBe(0);
    if (span === "2") continue;
    expect(tileBox!.height).toBeGreaterThanOrEqual(136);
    expect(tileBox!.height).toBeLessThanOrEqual(236);
    expect(Math.abs(tileBox!.height - declaredHeight)).toBeLessThanOrEqual(2);
    nonHookBoxes.push({ id: id ?? String(i), ...tileBox! });
  }

  expect(nonHookBoxes).toHaveLength(10);
  const distinctHeights = new Set(
    nonHookBoxes.map((b) => Math.round(b.height)),
  );
  expect(distinctHeights.size).toBeGreaterThanOrEqual(3);

  const minX = Math.min(...nonHookBoxes.map((b) => b.x));
  const maxX = Math.max(...nonHookBoxes.map((b) => b.x));
  expect(maxX - minX).toBeGreaterThan(100);
  const midX = (minX + maxX) / 2;
  const leftCol = nonHookBoxes
    .filter((b) => b.x < midX)
    .sort((a, b) => a.y - b.y);
  const rightCol = nonHookBoxes
    .filter((b) => b.x >= midX)
    .sort((a, b) => a.y - b.y);
  expect(leftCol.length).toBeGreaterThanOrEqual(2);
  expect(rightCol.length).toBeGreaterThanOrEqual(2);

  for (const col of [leftCol, rightCol]) {
    for (let i = 1; i < col.length; i++) {
      const prev = col[i - 1]!;
      const curr = col[i]!;
      const gap = curr.y - (prev.y + prev.height);
      expect(Math.abs(gap - 16)).toBeLessThanOrEqual(2);
    }
  }

  // Clicking a locked continuation tile shakes without opening flip modal
  await lockedContTile.click({ force: true });
  await expect(lockedContTile).toHaveClass(/wv-pin-shake/);
  await expect(page.getByTestId("block-modal")).toHaveCount(0);

  // 1. Flip open Space video hook, scrub seek slider, complete
  await hookTile.click();
  await expect(page.getByTestId("block-modal")).toHaveAttribute(
    "data-flip-phase",
    "open",
  );
  await expect(page.getByTestId("hook-video-frame")).toHaveAttribute(
    "src",
    /W_B2UZ_ZoxU/,
  );

  const slider = page.getByRole("slider", { name: "Seek" });
  await slider.waitFor({ state: "visible" });
  // Wait for the 3D flip animation to settle before clicking the seek track
  await page.waitForTimeout(550);
  const sliderBox = await slider.boundingBox();
  expect(sliderBox).not.toBeNull();
  await slider.click({
    position: {
      x: Math.max(1, Math.floor(sliderBox!.width * 0.95)),
      y: Math.max(1, Math.floor(sliderBox!.height / 2)),
    },
  });

  const hookSave = page.waitForResponse(
    (r) =>
      r.url().includes("/api/student-path/") &&
      r.url().includes("/session") &&
      r.request().method() === "POST",
  );
  await page.getByTestId("block-complete-btn").click();
  expect((await hookSave).status()).toBe(200);
  await expect(page.getByTestId("deck-progress")).toContainText("1 of 11 done");
  await expect(page.getByTestId("block-modal")).toHaveCount(0);

  // 2. Flip open ELA, Escape closes without completing, then answer "blue"
  await elaTile.click();
  await expect(page.getByTestId("block-modal")).toHaveAttribute(
    "data-flip-phase",
    "open",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("block-modal")).toHaveCount(0);
  await expect(page.getByTestId("deck-progress")).toContainText("1 of 11 done");

  await elaTile.click();
  await expect(page.getByTestId("block-modal")).toHaveAttribute(
    "data-flip-phase",
    "open",
  );
  await page.locator('[data-choice-id="a"]').click();
  const elaSave = page.waitForResponse(
    (r) =>
      r.url().includes("/api/student-path/") &&
      r.url().includes("/session") &&
      r.request().method() === "POST",
  );
  await page.getByTestId("block-complete-btn").click();
  expect((await elaSave).status()).toBe(200);
  await expect(page.getByTestId("deck-progress")).toContainText("2 of 11 done");
  await expect(page.getByTestId("block-modal")).toHaveCount(0);

  // 3. Flip open Art Paint-Bucket block, test fill/undo/Space-zoom/Enter/completion gate, and save
  await artTile.click();
  await expect(page.getByTestId("block-modal")).toHaveAttribute(
    "data-flip-phase",
    "open",
  );
  await expect(page.getByTestId("art-svg-canvas")).toBeVisible();
  await expect(page.getByTestId("art-ink-layer")).toBeAttached();
  const artCompleteBtn = page.getByTestId("block-complete-btn");
  await expect(artCompleteBtn).toBeDisabled();

  const regions = page.locator('[data-testid^="art-region-"]');
  const regionCount = await regions.count();
  expect(regionCount).toBeGreaterThanOrEqual(4);

  const firstRegion = regions.nth(0);
  const secondRegion = regions.nth(1);

  await page.getByTestId("swatch-signal-blue").click();
  await firstRegion.dispatchEvent("click");
  await expect(firstRegion).toHaveAttribute("fill", "#3d6cff");
  await expect(artCompleteBtn).toBeEnabled();

  await page.getByTestId("art-undo-btn").click();
  await expect(firstRegion).toHaveAttribute("fill", "#fffdf8");
  await expect(artCompleteBtn).toBeDisabled();

  // Hold Spacebar to magnify, release Spacebar to reset
  const canvasFrame = page.getByTestId("art-canvas-frame");
  await expect(canvasFrame).toHaveAttribute("data-zoomed", "false");
  await page.keyboard.down("Space");
  await expect(canvasFrame).toHaveAttribute("data-zoomed", "true");
  await page.keyboard.up("Space");
  await expect(canvasFrame).toHaveAttribute("data-zoomed", "false");

  await secondRegion.focus();
  await page.keyboard.press("Enter");
  await expect(secondRegion).toHaveAttribute("fill", "#3d6cff");
  await expect(secondRegion).toBeFocused();
  await expect(artCompleteBtn).toBeEnabled();

  const artSave = page.waitForResponse(
    (r) =>
      r.url().includes("/api/student-path/") &&
      r.url().includes("/session") &&
      r.request().method() === "POST",
  );
  await artCompleteBtn.click();
  expect((await artSave).status()).toBe(200);
  await expect(page.getByTestId("deck-progress")).toContainText("3 of 11 done");
  await expect(page.getByTestId("block-modal")).toHaveCount(0);

  expect(pageErrors).toEqual([]);
});

test("displays 5-slot read-only Trophy Bag for Cosmo and syncs equipped items to Galaxy", async ({
  page,
  request,
}) => {
  test.setTimeout(60_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  const roomData = (await (await request.get("/api/room")).json()) as {
    students: { id: string; firstName: string }[];
  };
  const cosmoId = roomData.students.find((s) => s.firstName === "Cosmo")!.id;

  await page.goto("/s/demo-space-lesson", { waitUntil: "domcontentloaded" });
  await page.locator('[data-student-pick="Cosmo"]').click();

  await expect(page.getByTestId("student-deck-avatar")).toBeVisible();
  await page.getByTestId("student-tab-trophy-bag").click();

  await expect(page.getByTestId("trophy-bag-grid")).toBeVisible();
  await expect(page.getByTestId("avatar-wear-now")).toBeVisible();

  const equippedItems = [
    "helmet_01",
    "cape_social:red",
    "badge_science",
  ] as const;

  for (const itemId of equippedItems) {
    await expect(
      page
        .getByTestId("student-deck-avatar")
        .locator(`[data-equipped-item="${itemId}"]`),
    ).toBeVisible();
    await expect(
      page
        .getByTestId("avatar-wear-now")
        .locator(`[data-equipped-item="${itemId}"]`),
    ).toBeVisible();
  }

  // Reload and verify persistence on /s/[token]
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator('[data-student-pick="Cosmo"]').click();
  for (const itemId of equippedItems) {
    await expect(
      page
        .getByTestId("student-deck-avatar")
        .locator(`[data-equipped-item="${itemId}"]`),
    ).toBeVisible();
  }

  // Verify equipped items sync to Cosmo's node on / (Galaxy Home)
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const cosmoNode = page.locator(`[data-student-id="${cosmoId}"]`);
  await expect(cosmoNode).toBeVisible();
  for (const itemId of equippedItems) {
    await expect(
      cosmoNode.locator(`[data-equipped-item="${itemId}"]`),
    ).toBeVisible();
  }

  expect(pageErrors).toEqual([]);
});

test("counts multiple attempts on a block and flags >= highAttempts as a struggle node on profile", async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  try {
    const roomData = (await (await request.get("/api/room")).json()) as {
      students: { id: string; firstName: string }[];
    };
    const cosmoId = roomData.students.find((s) => s.firstName === "Cosmo")!.id;

    await page.goto("/s/demo-space-lesson", { waitUntil: "domcontentloaded" });
    await page.locator('[data-student-pick="Cosmo"]').click();
    await page.getByTestId("student-tab-blocks").click();

    await page.locator('[data-block-id="ela"]').click();
    await expect(page.getByTestId("block-modal")).toHaveAttribute("data-flip-phase", "open");
    await page.waitForTimeout(550);

    // Click two wrong answers then the right answer -> 3 attempts (>= alerts.highAttempts)
    await page.locator('[data-choice-id="b"]').click();
    await page.locator('[data-choice-id="c"]').click();
    await page.locator('[data-choice-id="a"]').click();

    const saveRes = page.waitForResponse(
      (r) =>
        r.url().includes("/api/student-path/") &&
        r.url().includes("/session") &&
        r.request().method() === "POST",
    );
    await page.getByTestId("block-complete-btn").click();
    expect((await saveRes).status()).toBe(200);

    // Open Cosmo's profile: 3 attempts renders as a struggle node with "3 tries" in tooltip
    await page.goto(`/students/${cosmoId}`, { waitUntil: "domcontentloaded" });
    const struggleNode = page
      .locator('[data-testid="mastery-chart"] svg [data-testid^="mastery-node-"][data-kind="struggle"]')
      .last();
    await expect(struggleNode).toBeVisible();
    await struggleNode.focus();
    await expect(page.getByTestId("mastery-chart")).toContainText("3 tries");

    expect(pageErrors).toEqual([]);
  } finally {
    await request.post("/api/demo", {
      data: { action: "reset", profile: "sales_walkthrough" },
    });
  }
});

test("opens student-switch-modal on Switch, dismisses on Escape without teardown, and switches student with ?student= sync", async ({
  page,
  request,
}) => {
  test.setTimeout(60_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  const roomData = (await (await request.get("/api/room")).json()) as {
    students: { id: string; firstName: string }[];
  };
  const leoId = roomData.students.find((s) => s.firstName === "Leo")!.id;

  await page.goto("/s/demo-space-lesson", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("roster-picker")).toBeVisible();
  await page.locator('[data-student-pick="Maya"]').click();
  await page.getByTestId("student-tab-blocks").click();

  await expect(page.getByTestId("mosaic-grid")).toBeVisible();
  await expect(page.locator("header")).toContainText("Maya");

  // Click Switch -> opens modal without tearing down mosaic or showing roster-picker
  await page.getByTestId("switch-student-btn").click();
  const modal = page.getByTestId("student-switch-modal");
  await expect(modal).toBeVisible();
  await expect(modal).toHaveAttribute("role", "dialog");
  await expect(modal).toHaveAttribute("aria-modal", "true");
  await expect(page.getByTestId("roster-picker")).toHaveCount(0);
  await expect(page.getByTestId("mosaic-grid")).toBeVisible();
  await expect(modal.locator('[data-switch-student-pick="Maya"]')).toHaveAttribute(
    "aria-current",
    "true",
  );

  // Escape closes modal and keeps Maya active
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("student-switch-modal")).toHaveCount(0);
  await expect(page.locator("header")).toContainText("Maya");
  await expect(page.getByTestId("mosaic-grid")).toBeVisible();

  // Re-open and switch to Leo -> updates header & ?student=<leoId>
  await page.getByTestId("switch-student-btn").click();
  await expect(modal).toBeVisible();
  await modal.locator('[data-switch-student-pick="Leo"]').click();

  await expect(page.getByTestId("student-switch-modal")).toHaveCount(0);
  await expect(page.locator("header")).toContainText("Leo");
  expect(new URL(page.url()).searchParams.get("student")).toBe(leoId);

  // Reloading keeps Leo selected via ?student=<leoId>
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("roster-picker")).toHaveCount(0);
  await expect(page.locator("header")).toContainText("Leo");

  expect(pageErrors).toEqual([]);
});

test("embeds 3D World tab under header with lazy video hook, live Trophy Bag gear sync, student switch, and 2D fallback", async ({
  page,
  request,
}) => {
  test.setTimeout(60_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  try {
    await page.goto("/s/demo-space-lesson", { waitUntil: "domcontentloaded" });
    await page.locator('[data-student-pick="Cosmo"]').click();
    await page.getByTestId("student-tab-world").click();
    const worldStage = page.getByTestId("student-world-stage");
    await expect(worldStage).toBeVisible();

    // Header remains visible and unobstructed; zero iframes mounted before opening Stop 1
    await expect(page.getByTestId("student-deck-avatar")).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);

    // Zero standard codes or forbidden student copy in 3D world HUD
    const stageText = (await worldStage.textContent()) ?? "";
    expect(stageText).not.toMatch(/\b[234]\.[A-Z]{1,3}\.[A-Z]\.\d\b/);
    expect(stageText).not.toMatch(/\b(?:non-adjacent|adjacent|not next to|galaxy map|ready to travel|travel)\b/i);

    // Open Stop 1 Video Hook via primary CTA -> mounts lazy iframe -> complete
    await worldStage.getByRole("button", { name: /Watch Video Hook/i }).click();
    const worldModal = page.getByTestId("world-block-modal");
    await expect(worldModal).toBeVisible();
    await expect(page.getByTestId("hook-video-frame")).toHaveAttribute(
      "src",
      /W_B2UZ_ZoxU/,
    );

    const slider = worldModal.getByRole("slider", { name: "Seek" });
    const sliderBox = await slider.boundingBox();
    expect(sliderBox).not.toBeNull();
    await slider.click({
      position: {
        x: Math.max(1, Math.floor(sliderBox!.width * 0.95)),
        y: Math.max(1, Math.floor(sliderBox!.height / 2)),
      },
    });

    const hookSave = page.waitForResponse(
      (r) =>
        r.url().includes("/api/student-path/") &&
        r.url().includes("/session") &&
        r.request().method() === "POST",
    );
    await worldModal.getByTestId("block-complete-btn").click();
    expect((await hookSave).status()).toBe(200);
    await expect(page.getByTestId("world-block-modal")).toHaveCount(0);
    await expect(page.getByTestId("deck-progress")).toContainText("1 of 11 done");

    // Live Trophy Bag equip/unequip syncs to Weavr header avatar
    await page.getByTestId("trophy-bag-button").click();
    await expect(
      page.getByTestId("student-deck-avatar").locator('[data-equipped-item="helmet_01"]'),
    ).toBeVisible();
    await worldStage.getByRole("button", { name: /Number Helmet/i }).click();
    await expect(
      page.getByTestId("student-deck-avatar").locator('[data-equipped-item="helmet_01"]'),
    ).toHaveCount(0);
    await worldStage.getByRole("button", { name: /Number Helmet/i }).click();
    await expect(
      page.getByTestId("student-deck-avatar").locator('[data-equipped-item="helmet_01"]'),
    ).toBeVisible();

    // Shared-tablet student switch while in 3D World
    await page.getByTestId("switch-student-btn").click();
    const switchModal = page.getByTestId("student-switch-modal");
    await expect(switchModal).toBeVisible();
    await switchModal.locator('[data-switch-student-pick="Maya"]').click();
    await expect(page.locator("header")).toContainText("Maya");

    // Switch back to 2D Blocks view
    await page.getByTestId("student-tab-blocks").click();
    await expect(page.getByTestId("mosaic-grid")).toBeVisible();

    expect(pageErrors).toEqual([]);
  } finally {
    await request.post("/api/demo", {
      data: { action: "reset", profile: "sales_walkthrough" },
    });
  }
});

test("embeds Space & Animals PixiJS 2.OA.A.1 math games for Cosmo vs Pulsar and runs 90s Tour pill", async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  try {
    await request.post("/api/demo", {
      data: { action: "reset", profile: "sales_walkthrough" },
    });

    // 1. Tour pill starts collapsed on /, auto-expands on /?tour=1, and links to Beat 2 (Cosmo)
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("demo-tour-toggle")).toBeVisible();
    await expect(page.getByTestId("demo-tour-card")).toHaveCount(0);

    await page.goto("/?tour=1", { waitUntil: "domcontentloaded" });
    const tourCard = page.getByTestId("demo-tour-card");
    await expect(tourCard).toBeVisible();
    await expect(tourCard).toHaveAttribute("data-ready", "true");
    await page.getByTestId("demo-tour-cosmo").click();
    await expect(page).toHaveURL(/\/s\/demo-space-lesson\?student=/);
    await expect(page.locator("header")).toContainText("Station Luna");

    // 2. Real Space PixiJS Math game (2.OA.A.1) mounts lazily in 2D Blocks and cleans up on Escape
    await page.getByTestId("student-tab-blocks").click();
    await expect(page.getByTestId("mosaic-grid")).toBeVisible();
    await expect(page.getByTestId("stack-math-host")).toHaveCount(0);
    await page.locator('[data-block-id="math"]').click();
    await expect(page.getByTestId("block-modal")).toHaveAttribute("data-flip-phase", "open");
    await expect(page.getByTestId("block-standard-code")).toContainText("2.OA.A.1");
    await expect(page.getByTestId("stack-math-host")).toHaveAttribute(
      "data-game-slug",
      "station-luna-math",
    );
    await expect(page.locator('[data-testid="stack-math-host"] canvas')).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("block-modal")).toHaveCount(0);
    await expect(page.getByTestId("stack-math-host")).toHaveCount(0);

    // 3. Switch via tour pill to Pulsar (Animals) -> adapts lesson title & loads Beaver Dam PixiJS game
    await page.getByTestId("demo-tour-pulsar").click();
    await expect(page.locator("header")).toContainText("Clover Meadow Trail");
    await page.getByTestId("student-tab-blocks").click();
    await page.locator('[data-block-id="math"]').click();
    await expect(page.getByTestId("block-modal")).toHaveAttribute("data-flip-phase", "open");
    await expect(page.getByTestId("block-standard-code")).toContainText("2.OA.A.1");
    await expect(page.getByTestId("block-modal")).toContainText("logs");
    await expect(page.getByTestId("stack-math-host")).toHaveAttribute(
      "data-game-slug",
      "beaver-dam-math",
    );
    await expect(page.locator('[data-testid="stack-math-host"] canvas')).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("block-modal")).toHaveCount(0);

    // 4. Jump to Beat 3 (Nebula flagged struggle) and verify tour dismiss persists
    await page.getByTestId("demo-tour-beat-3").click();
    await expect(page).toHaveURL(/\/students\/.+\?alert=/);
    await expect(page.getByTestId("flagged-alert-banner")).toBeVisible();

    await page.getByTestId("demo-tour-close").click();
    await expect(page.getByTestId("demo-tour-card")).toHaveCount(0);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("demo-tour-toggle")).toBeVisible();
    await expect(page.getByTestId("demo-tour-card")).toHaveCount(0);

    expect(pageErrors).toEqual([]);
  } finally {
    await request.post("/api/demo", {
      data: { action: "reset", profile: "sales_walkthrough" },
    });
  }
});
