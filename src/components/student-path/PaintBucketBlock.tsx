"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { ArtCanvasEngine, type ArtworkSchema, type CompleteEvent, type FillEvent, type Swatch } from "@/lib/art/ArtCanvasEngine";
import { DEFAULT_PALETTE } from "@/lib/art/palette";

const INK = "var(--wv-ink, #1a1410)";
const LINE = "var(--wv-line, #e4d6c2)";
const SURFACE = "var(--wv-surface, #fffdf8)";

const pill = {
  minHeight: 44,
  padding: "0 16px",
  borderRadius: 999,
  border: `1px solid ${LINE}`,
  background: SURFACE,
  color: INK,
  fontWeight: 600,
  fontSize: 13,
} as const;

export function PaintBucketBlock({
  schema,
  palette = DEFAULT_PALETTE,
  initialFills,
  onFillsChange,
  onFill,
  onComplete,
}: {
  schema: ArtworkSchema;
  palette?: Swatch[];
  initialFills?: Record<string, string>;
  onFillsChange?: (fills: Record<string, string>, done: boolean) => void;
  onFill?: (event: FillEvent) => void;
  onComplete?: (event: CompleteEvent) => void;
}) {
  // Built once per artwork; callbacks are swapped in by effect so no closure is read during render.
  const engine = useMemo(
    () => new ArtCanvasEngine({ schema, palette, initialFills }),
    // initialFills seeds only the first mount of an artwork.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [schema, palette],
  );
  useEffect(() => {
    engine.setHandlers({ onRegionFill: onFill, onComplete });
  }, [engine, onFill, onComplete]);

  // Version counter: re-render on any engine change; the SVG keeps its nodes, so focus survives.
  const version = useRef(0);
  useSyncExternalStore(
    (cbk) => engine.subscribe(() => { version.current += 1; cbk(); }),
    () => version.current,
    () => 0,
  );
  useEffect(
    () => engine.subscribe(() => onFillsChange?.(engine.fills(), engine.isComplete())),
    [engine, onFillsChange],
  );

  const hasInkOverlay = Boolean(schema.inkPaths?.length);
  const frameRef = useRef<HTMLDivElement>(null);
  const pointerPctRef = useRef<{ x: number; y: number }>({ x: 50, y: 50 });
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.code !== "Space") return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      e.preventDefault();
      if (!e.repeat) {
        setZoomOrigin({ ...pointerPctRef.current });
        setZoomed(true);
      }
    };
    const onKeyUp = (e: globalThis.KeyboardEvent) => {
      if (e.code === "Space") setZoomed(false);
    };
    const onBlur = () => setZoomed(false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  const onKey = (id: string) => (e: KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      engine.fillRegion(id);
    }
  };

  return (
    <div data-testid="art-block" style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
      <div
        role="toolbar"
        aria-label="Color palette"
        style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {palette.map((s) => {
            const on = engine.selectedColor === s.hex;
            return (
              <button
                key={s.id}
                type="button"
                data-testid={`swatch-${s.id}`}
                aria-label={`Pick ${s.label}`}
                aria-pressed={on}
                title={s.label}
                onClick={() => engine.selectColor(s.hex)}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 999,
                  background: s.hex,
                  border: `1px solid ${LINE}`,
                  outline: on ? `3px solid ${INK}` : "none",
                  outlineOffset: 2,
                  cursor: "pointer",
                }}
              />
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            data-testid="art-undo-btn"
            disabled={!engine.canUndo}
            onClick={() => engine.undo()}
            style={{ ...pill, opacity: engine.canUndo ? 1 : 0.5, cursor: engine.canUndo ? "pointer" : "not-allowed" }}
          >
            Undo
          </button>
          <button
            type="button"
            data-testid="art-clear-btn"
            onClick={() => engine.reset()}
            style={{ ...pill, cursor: "pointer" }}
          >
            Reset
          </button>
        </div>
      </div>
      <div
        ref={frameRef}
        data-testid="art-canvas-frame"
        data-zoomed={zoomed ? "true" : "false"}
        onPointerMove={(e) => {
          const rect = frameRef.current?.getBoundingClientRect();
          if (!rect || rect.width <= 0 || rect.height <= 0) return;
          const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
          const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
          pointerPctRef.current = { x, y };
        }}
        style={{ background: SURFACE, border: `1px solid ${LINE}`, borderRadius: 16, padding: 8, overflow: "hidden", position: "relative" }}
      >
        <svg
          data-testid="art-svg-canvas"
          viewBox={schema.viewBox}
          role="group"
          aria-label={schema.title}
          style={{
            width: "100%",
            height: "auto",
            maxHeight: 210,
            display: "block",
            transform: zoomed ? "scale(2.6)" : "scale(1)",
            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
            transition: "transform 120ms ease-out",
            cursor: zoomed ? "crosshair" : "default",
          }}
        >
          {schema.regions.map((r) => {
            const fill = engine.fillOf(r.id);
            const Shape = r.tag;
            return (
              <g key={r.id}>
                <Shape
                  {...r.attrs}
                  fill={fill}
                  stroke={hasInkOverlay ? fill : INK}
                  strokeWidth={hasInkOverlay ? 0.8 : 2}
                  strokeLinejoin="round"
                  data-testid={`art-region-${r.id}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${r.label}, color ${fill}`}
                  onClick={() => engine.fillRegion(r.id)}
                  onKeyDown={onKey(r.id)}
                  style={{ cursor: "pointer", transition: "fill 150ms ease" }}
                />
                {r.hintText && r.labelCoords ? (
                  <text x={r.labelCoords.x} y={r.labelCoords.y} textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700} fill="#5c5348" pointerEvents="none">
                    {r.hintText}
                  </text>
                ) : null}
              </g>
            );
          })}
          {hasInkOverlay && (
            <g data-testid="art-ink-layer" pointerEvents="none" aria-hidden="true">
              {schema.inkPaths!.map((d, i) => (
                <path key={i} d={d} fill={INK} fillRule="evenodd" />
              ))}
            </g>
          )}
        </svg>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, fontSize: 12, fontWeight: 600 }}>
        <span style={{ opacity: 0.85 }}>
          {engine.filledCount} / {schema.regions.length} colored
        </span>
        <button
          type="button"
          data-testid="art-zoom-btn"
          aria-pressed={zoomed}
          onClick={() => {
            setZoomOrigin({ ...pointerPctRef.current });
            setZoomed((z) => !z);
          }}
          style={{ ...pill, minHeight: 32, padding: "0 12px", fontSize: 12, cursor: "pointer" }}
        >
          {zoomed ? "2.6x Zoom (release Space)" : "Hold Space to zoom"}
        </button>
      </div>
    </div>
  );
}
