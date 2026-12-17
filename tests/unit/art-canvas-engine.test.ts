import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PaintBucketBlock } from "@/components/student-path/PaintBucketBlock";
import { ArtCanvasEngine, BLANK, type ArtworkSchema } from "@/lib/art/ArtCanvasEngine";
import { DEFAULT_PALETTE } from "@/lib/art/palette";
import { LUNAR_STATION_SCHEMA } from "@/lib/art/schemas/lunar-station";
import { LUNAR_STATION_GUIDED_SCHEMA } from "@/lib/art/schemas/lunar-station-guided";
import {
  buildColoringPrompt,
  generateArtworkSchema,
  svgToArtworkSchema,
} from "@/lib/art/svg-generator";

const BLUE = DEFAULT_PALETTE[0]!.hex;
const CORAL = DEFAULT_PALETTE[1]!.hex;

function makeEngine(schema: ArtworkSchema = LUNAR_STATION_SCHEMA, opts: { initialFills?: Record<string, string> } = {}) {
  const onRegionFill = vi.fn();
  const onComplete = vi.fn();
  let t = 1_000_000;
  const engine = new ArtCanvasEngine({
    schema,
    palette: DEFAULT_PALETTE,
    initialFills: opts.initialFills,
    now: () => t,
    onRegionFill,
    onComplete,
  });
  return { engine, onRegionFill, onComplete, advance: (ms: number) => { t += ms; } };
}

describe("ArtCanvasEngine", () => {
  it("defaults to first swatch, fills regions, ignores no-op re-fills, and supports undo/reset", () => {
    const { engine, onRegionFill } = makeEngine();
    expect(engine.selectedColor).toBe(BLUE);
    expect(engine.fillOf("red_planet")).toBe(BLANK);

    engine.fillRegion("red_planet");
    expect(engine.fillOf("red_planet")).toBe(BLUE);
    expect(engine.attempts).toBe(1);
    expect(engine.canUndo).toBe(true);

    // Clicking with the same color is a no-op
    engine.fillRegion("red_planet");
    expect(engine.attempts).toBe(1);

    engine.selectColor(CORAL);
    engine.fillRegion("station_dome");
    expect(engine.fillOf("station_dome")).toBe(CORAL);

    engine.undo();
    expect(engine.fillOf("station_dome")).toBe(BLANK);
    expect(engine.fillOf("red_planet")).toBe(BLUE);

    engine.reset();
    expect(engine.fillOf("red_planet")).toBe(BLANK);
    expect(engine.canUndo).toBe(false);
    expect(engine.attempts).toBe(2);
    expect(onRegionFill).toHaveBeenCalled();
  });

  it("completes free-expression at minFills (default 1), reverts on undo, and fires onComplete once", () => {
    const { engine, onComplete, advance } = makeEngine();
    expect(engine.isComplete()).toBe(false);
    expect(engine.filledCount).toBe(0);

    advance(4000);
    engine.fillRegion(LUNAR_STATION_SCHEMA.regions[0]!.id);
    expect(engine.filledCount).toBe(1);
    expect(engine.isComplete()).toBe(true);
    expect(engine.done).toBe(true);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0]?.[0]?.durationSec).toBe(4);

    engine.undo();
    expect(engine.filledCount).toBe(0);
    expect(engine.isComplete()).toBe(false);
    expect(engine.done).toBe(false);

    const custom = makeEngine({ ...LUNAR_STATION_SCHEMA, minFills: 3 });
    custom.engine.fillRegion(LUNAR_STATION_SCHEMA.regions[0]!.id);
    custom.engine.fillRegion(LUNAR_STATION_SCHEMA.regions[1]!.id);
    expect(custom.engine.isComplete()).toBe(false);
    custom.engine.fillRegion(LUNAR_STATION_SCHEMA.regions[2]!.id);
    expect(custom.engine.isComplete()).toBe(true);
  });

  it("enforces targetColor in guided-match mode and round-trips initialFills without double-firing", () => {
    const { engine, onComplete } = makeEngine(LUNAR_STATION_GUIDED_SCHEMA);
    for (const r of LUNAR_STATION_GUIDED_SCHEMA.regions) {
      engine.selectColor(r.targetColor === BLUE ? CORAL : BLUE);
      engine.fillRegion(r.id);
    }
    expect(engine.isComplete()).toBe(false);
    expect(onComplete).not.toHaveBeenCalled();

    for (const r of LUNAR_STATION_GUIDED_SCHEMA.regions) {
      engine.selectColor(r.targetColor!);
      engine.fillRegion(r.id);
    }
    expect(engine.done).toBe(true);
    expect(onComplete).toHaveBeenCalledTimes(1);

    const restored = makeEngine(LUNAR_STATION_GUIDED_SCHEMA, {
      initialFills: JSON.parse(JSON.stringify(engine.fills())),
    });
    expect(restored.engine.done).toBe(true);
    expect(restored.onComplete).not.toHaveBeenCalled();
  });
});

describe("svg-generator", () => {
  it("strips unsafe elements, background plates, and extracts fillable primitives in paint order", () => {
    const raw = `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
        <script>alert(1)</script>
        <text x="10" y="20">NO TEXT</text>
        <rect x="0" y="0" width="400" height="300" fill="#ffffff" />
        <g id="layer1">
          <circle id="sun" cx="60" cy="60" r="30" fill="#ff0" onclick="evil()" />
          <path data-region="rocket_body" d="M120,40 L160,180 L80,180 Z" stroke="#000" />
          <polygon points="90,180 70,220 110,220" />
        </g>
      </svg>
    `;
    const schema = svgToArtworkSchema(raw, { id: "rocket_test", title: "Rocket Test" });
    expect(schema.viewBox).toBe("0 0 400 300");
    expect(schema.regions).toHaveLength(3);
    expect(schema.regions.map((r) => r.id)).toEqual(["sun", "rocket_body", "polygon_3"]);
    expect(schema.regions[0]?.tag).toBe("circle");
    expect(schema.regions[0]?.attrs).toEqual({ cx: "60", cy: "60", r: "30" });
    expect(schema.regions[1]?.attrs).toEqual({ d: "M120,40 L160,180 L80,180 Z" });
  });

  it("rejects degenerate 1-shape SVGs and falls back gracefully when offline or on error", async () => {
    expect(() =>
      svgToArtworkSchema(`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="20" /></svg>`, {
        id: "one",
        title: "One",
      }),
    ).toThrow("DEGENERATE_SVG");

    const offline = await generateArtworkSchema({
      prompt: buildColoringPrompt("rocket"),
      id: "offline_test",
      title: "Offline",
      fallback: LUNAR_STATION_SCHEMA,
      apiKey: "",
    });
    expect(offline.source).toBe("fallback");
    expect(offline.reason).toBe("no_key");
    expect(offline.schema).toBe(LUNAR_STATION_SCHEMA);

    const mockFetch = vi.fn<typeof fetch>(async () =>
      new Response(
        JSON.stringify({
          data: [
            {
              svg: `<svg viewBox="0 0 200 200"><circle id="planet" cx="80" cy="80" r="30"/><rect id="ship" x="20" y="120" width="60" height="30"/></svg>`,
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );
    const online = await generateArtworkSchema({
      prompt: buildColoringPrompt("space"),
      id: "quiver_test",
      title: "Quiver Space",
      fallback: LUNAR_STATION_SCHEMA,
      apiKey: "test-key",
      fetchImpl: mockFetch,
    });
    expect(online.source).toBe("quiver");
    expect(online.schema.regions).toHaveLength(2);
    const reqInit = mockFetch.mock.calls[0]?.[1];
    const body = JSON.parse(String(reqInit?.body));
    expect(body.model).toBe("arrow-1");
    expect(body.temperature).toBeUndefined();
    expect(body.top_p).toBeUndefined();
  });
});

describe("PaintBucketBlock SSR", () => {
  it("renders all 6 color swatches, Undo/Reset controls, and all 12 accessible SVG regions", () => {
    const html = renderToStaticMarkup(
      createElement(PaintBucketBlock, { schema: LUNAR_STATION_SCHEMA }),
    );
    expect(html).toContain('data-testid="art-block"');
    expect(html).toContain('data-testid="art-svg-canvas"');
    expect(html).toContain('data-testid="art-undo-btn"');
    expect(html).toContain('data-testid="art-clear-btn"');
    expect(html).toContain('data-testid="art-canvas-frame"');
    expect(html).toContain('data-testid="art-zoom-btn"');
    expect(html).not.toContain('data-testid="art-ink-layer"');
    for (const s of DEFAULT_PALETTE) {
      expect(html).toContain(`data-testid="swatch-${s.id}"`);
    }
    for (const r of LUNAR_STATION_SCHEMA.regions) {
      expect(html).toContain(`data-testid="art-region-${r.id}"`);
    }
  });

  it("renders non-interactive inkPaths overlay and fillRule when supplied", () => {
    const traced: ArtworkSchema = {
      id: "traced_demo",
      title: "Traced demo",
      viewBox: "0 0 100 100",
      validationMode: "free-expression",
      regions: [
        { id: "ring", label: "Ring", tag: "path", attrs: { d: "M10,10 H90 V90 H10 Z", fillRule: "evenodd" } },
      ],
      inkPaths: ["M8,8 H92 V92 H8 Z"],
    };
    const html = renderToStaticMarkup(createElement(PaintBucketBlock, { schema: traced }));
    expect(html).toContain('data-testid="art-ink-layer"');
    expect(html).toContain('fill-rule="evenodd"');
  });
});
