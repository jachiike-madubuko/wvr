"use client";

import { createContext, useContext } from "react";

export interface ChartMargin {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ChartContextValue {
  data: Record<string, unknown>[];
  xDataKey: string;
  xScale: (d: Date) => number;
  yScale: (v: number) => number;
  width: number;
  height: number;
  innerWidth: number;
  innerHeight: number;
  margin: ChartMargin;
  hoveredIndex: number | null;
  setHoveredIndex: (index: number | null) => void;
}

export const ChartContext = createContext<ChartContextValue | null>(null);

export function useChart(): ChartContextValue {
  const ctx = useContext(ChartContext);
  if (!ctx) {
    throw new Error("useChart must be used inside <LineChart>");
  }
  return ctx;
}

export function toChartDate(value: unknown, fallbackIdx: number): Date {
  if (value instanceof Date) return value;
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date(2026, 9, 26 + fallbackIdx);
}
