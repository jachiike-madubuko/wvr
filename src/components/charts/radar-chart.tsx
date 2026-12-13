"use client";

import { createContext, type ReactNode, useCallback, useContext, useMemo } from "react";

export interface RadarMetric {
  key: string;
  label: string;
}

interface RadarContextValue {
  metrics: RadarMetric[];
  radius: number;
  levels: number;
  getAngle: (metricIndex: number) => number;
  getPointPosition: (metricIndex: number, value: number) => { x: number; y: number };
}

const RadarContext = createContext<RadarContextValue | null>(null);

export function useRadar(): RadarContextValue {
  const ctx = useContext(RadarContext);
  if (!ctx) {
    throw new Error("useRadar must be used within <RadarChart>");
  }
  return ctx;
}

export function RadarChart({
  metrics,
  size,
  levels = 5,
  margin = 60,
  children,
}: {
  metrics: RadarMetric[];
  size: number;
  levels?: number;
  margin?: number;
  children: ReactNode;
}) {
  const radius = (size - margin * 2) / 2;

  const getAngle = useCallback(
    (metricIndex: number) =>
      metricIndex * ((Math.PI * 2) / metrics.length) - Math.PI / 2,
    [metrics.length],
  );

  const getPointPosition = useCallback(
    (metricIndex: number, value: number) => {
      const angle = getAngle(metricIndex);
      const r = (value / 100) * radius;
      return { x: r * Math.cos(angle), y: r * Math.sin(angle) };
    },
    [getAngle, radius],
  );

  const value = useMemo<RadarContextValue>(
    () => ({ metrics, radius, levels, getAngle, getPointPosition }),
    [metrics, radius, levels, getAngle, getPointPosition],
  );

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {size >= 10 && (
        <RadarContext.Provider value={value}>
          <svg
            aria-hidden="true"
            width={size}
            height={size}
            style={{ overflow: "visible" }}
          >
            <g transform={`translate(${size / 2}, ${size / 2})`}>{children}</g>
          </svg>
        </RadarContext.Provider>
      )}
    </div>
  );
}

export function RadarGrid({
  showLabels = true,
  stroke = "var(--border)",
  strokeOpacity = 0.6,
}: {
  showLabels?: boolean;
  stroke?: string;
  strokeOpacity?: number;
}) {
  const { metrics, radius, levels } = useRadar();
  const n = metrics.length;

  return (
    <g>
      {Array.from({ length: levels }, (_, i) => {
        const r = ((i + 1) * radius) / levels;
        const points = Array.from({ length: n }, (__, k) => {
          const a = k * ((Math.PI * 2) / n) + Math.PI / n;
          return `${r * Math.sin(a)},${-r * Math.cos(a)}`;
        }).join(" ");
        return (
          <polygon
            key={`grid-${i}`}
            points={points}
            fill="none"
            stroke={stroke}
            strokeOpacity={strokeOpacity}
            strokeWidth={1}
            strokeLinecap="round"
          />
        );
      })}
      {showLabels &&
        Array.from({ length: levels }, (_, i) => (
          <text
            key={`level-label-${i}`}
            dominantBaseline="middle"
            fill="var(--chart-foreground-muted)"
            fontSize={9}
            textAnchor="start"
            x={4}
            y={-((i + 1) * radius) / levels}
          >
            {((i + 1) * 100) / levels}
          </text>
        ))}
    </g>
  );
}

export function RadarLabels({
  offset = 24,
  fontSize = 11,
}: {
  offset?: number;
  fontSize?: number;
}) {
  const { metrics, radius, getAngle } = useRadar();
  const labelRadius = radius + offset;

  return (
    <g>
      {metrics.map((metric, i) => {
        const angle = getAngle(i);
        const x = labelRadius * Math.cos(angle);
        const y = labelRadius * Math.sin(angle);
        return (
          <text
            key={`label-${metric.key}`}
            dominantBaseline="middle"
            fontSize={fontSize}
            fontWeight={500}
            style={{ fill: "var(--chart-label, oklch(0.65 0.01 260))" }}
            textAnchor="middle"
            x={x}
            y={y}
          >
            {metric.label}
          </text>
        );
      })}
    </g>
  );
}
