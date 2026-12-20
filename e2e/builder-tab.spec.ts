import { expect, test } from "@playwright/test";

const BLOCK_TYPES = new Set(["image", "font", "media"]);
const BLOCK_URLS = /google-analytics|googletagmanager|segment\.|hotjar|doubleclick|posthog/;

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const req = route.request();
    if (/youtube-nocookie\.com\/embed\//.test(req.url())) {
      return route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<html><body></body></html>",
      });
    }
    return BLOCK_TYPES.has(req.resourceType()) || BLOCK_URLS.test(req.url())
      ? route.abort()
      : route.continue();
  });
});

test("Builder Tab steers interest groups, enforces PII gate, persists, and propagates to /s/[token]", async ({
  page,
  request,
}) => {
  test.setTimeout(60_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  try {
    // Ensure deterministic sales_walkthrough baseline (seeds Total Solar Eclipse active + Alabama scheduled)
    await request.post("/api/demo", {
      data: { action: "switch", profile: "sales_walkthrough" },
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });

    // 1. Calendar shows seeded Total Solar Eclipse ribbon; clicking jumps into Builder
    await page.getByTestId("tab-calendar").click();
    const ribbon = page
      .getByTestId("calendar-theme-ribbon")
      .filter({ hasText: "Total Solar Eclipse" })
      .first();
    await expect(ribbon).toBeVisible();
    await ribbon.click();

    await expect(page.getByTestId("builder-studio")).toBeVisible();
    await expect(page.getByTestId("builder-title-input")).toHaveValue(
      "Total Solar Eclipse",
    );

    // 2. PII gate blocks roster full name / email client-side and server-side
    await page.getByTestId("builder-summary-input").fill("Email test@school.edu");
    await expect(page.getByTestId("builder-pii-badge")).toContainText("PII Blocked");
    await expect(page.getByTestId("builder-publish-btn")).toBeDisabled();

    const piiRes = await request.post("/api/room/builder", {
      data: {
        presetId: null,
        title: "PII Test",
        summary: "Note for Maya Lopez",
        keyFacts: [],
        vocab: [],
        accentColor: "#f59e0b",
        startDate: "2026-12-14",
        endDate: "2026-12-18",
        status: "scheduled",
        priority: 1,
        blendIntensity: "balanced",
        modalityTilt: "balanced",
        targetSubjects: ["math"],
        targetPackIds: ["pack_space"],
        packOverrides: {},
      },
    });
    expect(piiRes.status()).toBe(422);

    // 3. Switch to Alabama Heritage & Rocket City, dial Spotlight + Hands-On, edit Space hook, preview sim, publish
    await page.getByTestId("builder-preset-alabama_heritage").click();
    await expect(page.getByTestId("builder-pii-badge")).toContainText("PII Clear");
    await page.getByTestId("builder-intensity-spotlight").click();
    await page.getByTestId("builder-tilt-hands_on").click();

    // Check 6-group matrix updated
    await expect(page.getByTestId("builder-matrix-card-pack_space")).toContainText(
      "Huntsville",
    );
    await expect(page.getByTestId("builder-matrix-card-pack_music")).toContainText(
      "Muscle Shoals",
    );

    // Inspect & tweak Space hook
    await page.getByTestId("inspect-pack-btn-pack_space").click();
    await expect(page.getByTestId("builder-inspector")).toBeVisible();
    await page.getByTestId("edit-block-btn-hook").click();
    await page
      .getByTestId("edit-block-title-hook")
      .fill("Rocket City Huntsville Launch");
    await page.getByTestId("edit-block-btn-hook").click();

    // Switch to Simulated Student Deck
    await page.getByTestId("builder-view-sim").click();
    await expect(page.getByTestId("builder-student-sim")).toContainText(
      "Rocket City Huntsville Launch",
    );

    // Publish to Postgres
    const savePromise = page.waitForResponse(
      (r) => r.url().includes("/api/room/builder/") && r.request().method() === "PATCH",
    );
    await page.getByTestId("builder-publish-btn").click();
    expect((await savePromise).status()).toBe(200);
    await expect(page.getByTestId("builder-toast")).toContainText("Published");

    // 4. Reload and verify persistence
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByTestId("tab-builder").click();
    await expect(page.getByTestId("builder-title-input")).toHaveValue(
      "Alabama Heritage & Rocket City",
    );

    // 5. Verify live propagation onto /s/demo-space-lesson for Maya (pack_space)
    await page.goto("/s/demo-space-lesson", { waitUntil: "domcontentloaded" });
    await page.locator('[data-student-pick="Maya"]').click();
    await page.getByTestId("student-tab-blocks").click();

    await expect(page.getByTestId("student-active-theme")).toContainText(
      "Alabama Heritage & Rocket City",
    );
    await expect(page.locator('[data-block-id="hook"]')).toContainText(
      "Rocket City Huntsville Launch",
    );
    const spotlightTile = page.locator('[data-builder-spotlight="true"]').first();
    await expect(spotlightTile).toBeVisible();
    await expect(spotlightTile).toHaveAttribute("data-locked", "false");

    await spotlightTile.click();
    await expect(page.getByTestId("block-modal")).toBeVisible();
    await expect(page.getByTestId("block-modal")).toContainText("Huntsville");

    expect(pageErrors).toEqual([]);
  } finally {
    // Restore clean sales_walkthrough baseline for subsequent E2E specs
    await request.post("/api/demo", {
      data: { action: "switch", profile: "sales_walkthrough" },
    });
  }
});
