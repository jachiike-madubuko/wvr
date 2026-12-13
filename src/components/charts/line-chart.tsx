"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { ChartContext, toChartDate, type ChartMargin } from "./chart-context";

const DEFAULT_MARGIN: ChartMargin = { top: 16, right: 20, bottom: 28, left: 20 };
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useContainerSize(ref: RefObject<HTMLDivElement | null>, debounceMs = 50) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const style = getComputedStyle(el);
      const w = Number.parseFloat(style.width);
      const h = Number.parseFloat(style.height);
      const next = {
        width: Number.isFinite(w) ? w : el.clientWidth,
        height: Number.isFinite(h) ? h : el.clientHeight,
      };
      setSize((prev) =>
        prev.width === next.width && prev.height === next.height ? prev : next,
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const obs = new ResizeObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(measure, debounceMs);
    });
    obs.observe(el);
    return () => {
      obs.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [ref, debounceMs]);

  return size;
}

function splitChildren(children: ReactNode): {
  regular: ReactNode[];
  postOverlay: ReactNode[];
  tooltip: ReactNode[];
} {
  const regular: ReactNode[] = [];
  const postOverlay: ReactNode[] = [];
  const tooltip: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) {
      regular.push(child);
      return;
    }
    const type = child.type as { __isPostOverlay?: boolean; __isTooltip?: boolean };
    if (type.__isTooltip) tooltip.push(child);
    else if (type.__isPostOverlay) postOverlay.push(child);
    else regular.push(child);
  });
  return { regular, postOverlay, tooltip };
}

export function LineChart({
  data,
  xDataKey = "date",
  yScaleDomainMax,
  style,
  children,
}: {
  data: Record<string, unknown>[];
  xDataKey?: string;
  yScaleDomainMax?: number;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { width, height } = useContainerSize(containerRef);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const { regular, postOverlay, tooltip } = useMemo(
    () => splitChildren(children),
    [children],
  );

  const w = Math.max(width || 480, 120);
  const h = Math.max(height || 200, 100);
  const innerWidth = Math.max(w - DEFAULT_MARGIN.left - DEFAULT_MARGIN.right, 20);
  const innerHeight = Math.max(h - DEFAULT_MARGIN.top - DEFAULT_MARGIN.bottom, 20);

  const dates = data.map((row, idx) => toChartDate(row[xDataKey], idx));
  const times = dates.map((d) => d.getTime());
  const minMs = times.length > 0 ? Math.min(...times) : new Date(2026, 9, 26).getTime();
  const rawMaxMs = times.length > 0 ? Math.max(...times) : minMs;
  const maxMs = rawMaxMs > minMs ? rawMaxMs : minMs + 60_000;
  const spanMs = maxMs - minMs;

  const xScale = (d: Date) => ((d.getTime() - minMs) / spanMs) * innerWidth;
  const maxY = yScaleDomainMax ?? 1;
  const yScale = (v: number) => innerHeight * (1 - v / maxY);

  const handleMove = (clientX: number, rectLeft: number) => {
    if (dates.length === 0) return;
    const localX = clientX - rectLeft - DEFAULT_MARGIN.left;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < dates.length; i++) {
      const dist = Math.abs(xScale(dates[i]!) - localX);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    setHoveredIndex(bestIdx);
  };

  return (
    <div ref={containerRef} className="relative w-full select-none" style={style}>
      <ChartContext.Provider
        value={{
          data,
          xDataKey,
          xScale,
          yScale,
          width: w,
          height: h,
          innerWidth,
          innerHeight,
          margin: DEFAULT_MARGIN,
          hoveredIndex,
          setHoveredIndex,
        }}
      >
        <div className="relative h-full w-full">
          <svg
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            className="block h-full w-full overflow-visible"
            onMouseMove={(e) =>
              handleMove(e.clientX, e.currentTarget.getBoundingClientRect().left)
            }
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <g transform={`translate(${DEFAULT_MARGIN.left},${DEFAULT_MARGIN.top})`}>
              {regular}
              {postOverlay}
            </g>
          </svg>
          {tooltip}
        </div>
      </ChartContext.Provider>
    </div>
  );
}
