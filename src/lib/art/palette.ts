import type { Swatch } from "./ArtCanvasEngine";

/** Weaver tokens (--wv-signal-*) plus two space accents. The last swatch is the eraser. */
export const DEFAULT_PALETTE: Swatch[] = [
  { id: "signal-blue", label: "Cosmic Blue", hex: "#3d6cff" },
  { id: "signal-coral", label: "Mars Coral", hex: "#ef5d52" },
  { id: "signal-mint", label: "Nebula Mint", hex: "#1ea35a" },
  { id: "solar-amber", label: "Solar Amber", hex: "#f59e0b" },
  { id: "royal-violet", label: "Galaxy Violet", hex: "#8b5cf6" },
  { id: "warm-cream", label: "Eraser", hex: "#fffdf8" },
];
