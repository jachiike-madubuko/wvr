import type { ReactNode } from "react";
import {
  COLLECTIBLE_BY_ID,
  type CollectibleSlot,
} from "@/lib/collectibles/catalog";

const INK = "#2b211a";

const CAPE_PALETTES: Record<string, { main: string; trim: string }> = {
  red: { main: "#dc2626", trim: "#fca5a5" },
  gold: { main: "#d97706", trim: "#fde047" },
  teal: { main: "#0d9488", trim: "#5eead4" },
};

function capePalette(variant: string) {
  return CAPE_PALETTES[variant] ?? CAPE_PALETTES.red!;
}

const SLOT_VIEWBOX: Record<CollectibleSlot, string> = {
  head: "4 -10 36 28",
  back: "2 18 40 34",
  body: "12 28 20 18",
  feet: "22 92 52 30",
  hands: "8 48 80 34",
};

function renderBustHead(itemId: string): ReactNode {
  if (itemId === "helmet_01") {
    return (
      <>
        <path
          d="M11 12C11.5 3.5 16 -0.5 22 -0.5C28 -0.5 32.5 3.5 33 12Z"
          fill="#1d4ed8"
          stroke={INK}
          strokeWidth={0.95}
        />
        <path
          d="M9.5 11.2Q22 8.2 34.5 11.2Q24 13.8 9.5 11.2Z"
          fill="#38bdf8"
          stroke={INK}
          strokeWidth={0.85}
        />
        <text
          x={22}
          y={7.4}
          textAnchor="middle"
          fontSize="6.5"
          fontWeight="800"
          fill="#fde047"
        >
          10
        </text>
      </>
    );
  }
  if (itemId === "visor_comeback") {
    return (
      <>
        <path
          d="M12.2 18.8H31.8L30.6 23.6Q22 25.2 13.4 23.6Z"
          fill="rgba(56,189,248,0.72)"
          stroke="#fbbf24"
          strokeWidth={1.05}
        />
        <line
          x1={14.5}
          y1={20.4}
          x2={19.5}
          y2={20.4}
          stroke="#ffffff"
          strokeWidth={0.95}
          strokeLinecap="round"
        />
      </>
    );
  }
  return null;
}

function renderBustBack(variant: string): ReactNode {
  const pal = capePalette(variant);
  return (
    <path
      d="M10 30L4 48H40L34 30Z"
      fill={pal.main}
      stroke={pal.trim}
      strokeWidth={1.1}
      strokeLinejoin="round"
    />
  );
}

function renderBustBody(itemId: string): ReactNode {
  if (itemId === "badge_science") {
    return (
      <>
        <circle
          cx={28.5}
          cy={36.5}
          r={3.2}
          fill="#38bdf8"
          stroke="#fde047"
          strokeWidth={0.85}
        />
        <ellipse
          cx={28.5}
          cy={36.5}
          rx={5.2}
          ry={1.4}
          transform="rotate(-18 28.5 36.5)"
          fill="none"
          stroke="#fde047"
          strokeWidth={0.85}
        />
      </>
    );
  }
  if (itemId === "star_traveler") {
    return (
      <polygon
        points="28.5,32.5 29.6,35 32.3,35.3 30.2,37 30.9,39.7 28.5,38.2 26.1,39.7 26.8,37 24.7,35.3 27.4,35"
        fill="#fbbf24"
        stroke={INK}
        strokeWidth={0.7}
      />
    );
  }
  return null;
}

/** Bust overlay (44x44 viewBox) for Galaxy nodes, Profile, and StudentSwitchModal. */
export function CollectibleOverlay({
  itemId,
  variant = "",
  markEquipped = true,
}: {
  itemId: string;
  variant?: string;
  markEquipped?: boolean;
}) {
  const item = COLLECTIBLE_BY_ID.get(itemId);
  if (!item) return null;

  let content: ReactNode = null;
  if (item.slot === "head") content = renderBustHead(itemId);
  else if (item.slot === "back") content = renderBustBack(variant);
  else if (item.slot === "body") content = renderBustBody(itemId);

  if (!content) return null;
  const tag = variant ? `${itemId}:${variant}` : itemId;
  return (
    <g
      data-equipped-item={markEquipped ? tag : undefined}
      data-catalog-id={markEquipped ? itemId : undefined}
    >
      {content}
    </g>
  );
}

/** Full-figure overlay (96x128 viewBox) for Trophy Bag "Avatar · what you wear now". */
export function RigCollectibleOverlay({
  itemId,
  variant = "",
  markEquipped = true,
}: {
  itemId: string;
  variant?: string;
  markEquipped?: boolean;
}) {
  const item = COLLECTIBLE_BY_ID.get(itemId);
  if (!item) return null;

  let content: ReactNode = null;
  switch (itemId) {
    case "cape_social": {
      const pal = capePalette(variant);
      content = (
        <path
          d="M28 52L14 104L48 100L82 104L68 52Z"
          fill={pal.main}
          stroke={pal.trim}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      );
      break;
    }
    case "helmet_01":
      content = (
        <>
          <path
            d="M28 24C29 10 38 4 48 4C58 4 67 10 68 24Z"
            fill="#1d4ed8"
            stroke={INK}
            strokeWidth={1.4}
          />
          <path
            d="M25 23Q48 18 71 23Q50 28 25 23Z"
            fill="#38bdf8"
            stroke={INK}
            strokeWidth={1.2}
          />
          <text
            x={48}
            y={17}
            textAnchor="middle"
            fontSize="10"
            fontWeight="800"
            fill="#fde047"
          >
            10
          </text>
        </>
      );
      break;
    case "visor_comeback":
      content = (
        <>
          <path
            d="M31 28H65L63 36Q48 39 33 36Z"
            fill="rgba(56,189,248,0.75)"
            stroke="#fbbf24"
            strokeWidth={1.5}
          />
          <line
            x1={35}
            y1={31}
            x2={44}
            y2={31}
            stroke="#ffffff"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        </>
      );
      break;
    case "badge_science":
      content = (
        <>
          <circle
            cx={56}
            cy={66}
            r={5.5}
            fill="#38bdf8"
            stroke="#fde047"
            strokeWidth={1.2}
          />
          <ellipse
            cx={56}
            cy={66}
            rx={9}
            ry={2.6}
            transform="rotate(-18 56 66)"
            fill="none"
            stroke="#fde047"
            strokeWidth={1.2}
          />
        </>
      );
      break;
    case "star_traveler":
      content = (
        <polygon
          points="56,58 58.2,63.2 63.8,63.6 59.5,67.2 60.8,72.6 56,69.6 51.2,72.6 52.5,67.2 48.2,63.6 53.8,63.2"
          fill="#fbbf24"
          stroke={INK}
          strokeWidth={1.1}
        />
      );
      break;
    case "boots_streak":
      content = (
        <>
          <path
            d="M30 100H42V114H28V106Z"
            fill="#f97316"
            stroke="#fde047"
            strokeWidth={1.3}
            strokeLinejoin="round"
          />
          <path
            d="M54 100H66V106L68 114H54Z"
            fill="#f97316"
            stroke="#fde047"
            strokeWidth={1.3}
            strokeLinejoin="round"
          />
        </>
      );
      break;
    case "gloves_ela":
      content = (
        <>
          <circle cx={19} cy={74} r={5.5} fill="#8b5cf6" stroke="#ddd6fe" strokeWidth={1.2} />
          <circle cx={77} cy={74} r={5.5} fill="#8b5cf6" stroke="#ddd6fe" strokeWidth={1.2} />
        </>
      );
      break;
    case "brush_art":
      content = (
        <g transform="translate(74 58) rotate(22)">
          <rect x={0} y={0} width={3.6} height={18} rx={1.5} fill="#f59e0b" stroke={INK} strokeWidth={1} />
          <path d="M-1 0L4.6 0L2.5 -6H1Z" fill="#ec4899" stroke={INK} strokeWidth={0.9} />
        </g>
      );
      break;
  }

  if (!content) return null;
  const tag = variant ? `${itemId}:${variant}` : itemId;
  return (
    <g
      data-equipped-item={markEquipped ? tag : undefined}
      data-catalog-id={markEquipped ? itemId : undefined}
    >
      {content}
    </g>
  );
}

/** Tile preview icon for TrophyBagPanel. */
export function CollectibleIcon({
  itemId,
  variant = "",
  locked = false,
  className,
}: {
  itemId: string;
  variant?: string;
  locked?: boolean;
  className?: string;
}) {
  const item = COLLECTIBLE_BY_ID.get(itemId);
  const slot: CollectibleSlot = item?.slot ?? "head";
  const viewBox = SLOT_VIEWBOX[slot];
  const usesRigViewBox = slot === "feet" || slot === "hands";

  return (
    <svg
      viewBox={viewBox}
      className={className}
      aria-hidden="true"
      focusable="false"
      style={
        locked
          ? { filter: "grayscale(1) brightness(0.42)", opacity: 0.55 }
          : undefined
      }
    >
      {usesRigViewBox ? (
        <RigCollectibleOverlay
          itemId={itemId}
          variant={variant}
          markEquipped={false}
        />
      ) : (
        <CollectibleOverlay
          itemId={itemId}
          variant={variant}
          markEquipped={false}
        />
      )}
    </svg>
  );
}
