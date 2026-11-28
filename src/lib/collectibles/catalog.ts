export const SLOTS = ["head", "back", "body", "feet", "hands"] as const;
export type CollectibleSlot = (typeof SLOTS)[number];

export const SLOT_LABEL: Record<CollectibleSlot, string> = {
  head: "Head",
  back: "Back (capes)",
  body: "Body",
  feet: "Feet",
  hands: "Hands",
};

export type CollectibleCatalogItem = {
  id: string;
  name: string;
  slot: CollectibleSlot;
  mnemonic: string;
};

export const COLLECTIBLE_CATALOG: readonly CollectibleCatalogItem[] = [
  { id: "helmet_01", name: "Number Helmet", slot: "head", mnemonic: "Mastered 10s addition" },
  { id: "visor_comeback", name: "Comeback Visor", slot: "head", mnemonic: "Kept going after 3 misses" },
  { id: "cape_social", name: "Social Cape", slot: "back", mnemonic: "Put spaceflight events in order" },
  { id: "badge_science", name: "Planet Badge", slot: "body", mnemonic: "Matched the planets to their names" },
  { id: "star_traveler", name: "Traveler Star", slot: "body", mnemonic: "Traveled to a new galaxy" },
  { id: "boots_streak", name: "Streak Boots", slot: "feet", mnemonic: "Answered 3 in a row on the first try" },
  { id: "gloves_ela", name: "Word Gloves", slot: "hands", mnemonic: "Mastered sight words" },
  { id: "brush_art", name: "Art Brush", slot: "hands", mnemonic: "Filled the planet with the right colors" },
] as const;

export const COLLECTIBLE_BY_ID: ReadonlyMap<string, CollectibleCatalogItem> = new Map(
  COLLECTIBLE_CATALOG.map((item) => [item.id, item]),
);

// Proposed variant fixtures (OQ-6): Gold and Teal lines are proposed copy; Red uses W4 line.
export const VARIANT_LABEL: Record<string, string> = {
  red: "Red",
  gold: "Gold",
  teal: "Teal",
};

export const VARIANT_MNEMONIC: Record<string, string> = {
  "cape_social:red": "Put spaceflight events in order",
  "cape_social:gold": "Matched landmarks to their countries",
  "cape_social:teal": "Put a day of school in time order",
};

export type ItemStatus = "equipped" | "owned" | "locked";

export type OwnedItem = {
  catalogId: string;
  variant: string;
  equipped: boolean;
};

export type StudentCollectibleRecord = {
  itemId: string;
  variant: string;
  slot: CollectibleSlot;
  equipped: boolean;
  milestoneId: string;
  recallNote: string;
  unlockedAt: string;
};

export type EquippedItem = {
  itemId: string;
  variant: string;
};

export type EquippedLoadout = Partial<Record<CollectibleSlot, EquippedItem>>;

export type TrophyBagTile = {
  key: string;
  catalogId: string;
  variant: string;
  slot: CollectibleSlot;
  title: string;
  mnemonic: string | null;
  status: ItemStatus;
};

export function slotOf(catalogId: string): CollectibleSlot {
  const row = COLLECTIBLE_BY_ID.get(catalogId);
  if (!row) throw new Error(`unknown catalog id: ${catalogId}`);
  return row.slot;
}

/** At most one equipped item per slot. Owned-but-unequipped is allowed. */
export function assertEquippedInvariant(owned: readonly OwnedItem[]): void {
  const equipped = new Map<CollectibleSlot, string>();
  for (const item of owned) {
    if (!item.equipped) continue;
    const slot = slotOf(item.catalogId);
    const key = `${item.catalogId}:${item.variant}`;
    const prior = equipped.get(slot);
    if (prior) {
      throw new Error(`slot ${slot} has two equipped items: ${prior} and ${key}`);
    }
    equipped.set(slot, key);
  }
}

export function slotCountLabel(owned: number, equipped: number): string {
  if (owned === 0) return "none owned yet";
  const eq = equipped === 0 ? "none equipped" : `${equipped} equipped`;
  return `${owned} owned · ${eq}`;
}

export function loadoutFromCollectibles(
  records: readonly StudentCollectibleRecord[],
): EquippedLoadout {
  assertEquippedInvariant(
    records.map((r) => ({
      catalogId: r.itemId,
      variant: r.variant ?? "",
      equipped: r.equipped,
    })),
  );
  const loadout: EquippedLoadout = {};
  for (const record of records) {
    if (!record.equipped) continue;
    const slot = slotOf(record.itemId);
    loadout[slot] = { itemId: record.itemId, variant: record.variant ?? "" };
  }
  return loadout;
}

export function buildTrophyBagTiles(
  records: readonly StudentCollectibleRecord[],
): TrophyBagTile[] {
  assertEquippedInvariant(
    records.map((r) => ({
      catalogId: r.itemId,
      variant: r.variant ?? "",
      equipped: r.equipped,
    })),
  );

  const byCatalog = new Map<string, StudentCollectibleRecord[]>();
  for (const rec of records) {
    if (!COLLECTIBLE_BY_ID.has(rec.itemId)) continue;
    const list = byCatalog.get(rec.itemId) ?? [];
    list.push(rec);
    byCatalog.set(rec.itemId, list);
  }

  const tiles: TrophyBagTile[] = [];
  for (const item of COLLECTIBLE_CATALOG) {
    const ownedRows = byCatalog.get(item.id) ?? [];
    if (ownedRows.length === 0) {
      tiles.push({
        key: `${item.id}:`,
        catalogId: item.id,
        variant: "",
        slot: item.slot,
        title: item.name,
        mnemonic: null,
        status: "locked",
      });
      continue;
    }

    for (const row of ownedRows) {
      const variant = row.variant ?? "";
      const vLabel = variant ? VARIANT_LABEL[variant] ?? variant : "";
      const title = vLabel ? `${item.name} · ${vLabel}` : item.name;
      const mnemonic =
        row.recallNote.trim() ||
        VARIANT_MNEMONIC[`${item.id}:${variant}`] ||
        item.mnemonic;
      tiles.push({
        key: `${item.id}:${variant}`,
        catalogId: item.id,
        variant,
        slot: item.slot,
        title,
        mnemonic,
        status: row.equipped ? "equipped" : "owned",
      });
    }
  }
  return tiles;
}

export const CHIP_BG_RGBA = [6, 12, 24, 0.92] as const;
export const CHIP_BG = "rgba(6, 12, 24, 0.92)";

function relativeLuminance([r, g, b]: readonly [number, number, number]): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.1 contrast ratio of `fg` over translucent `chipRgba` composited onto `backdrop`. */
export function contrastRatioOverBg(
  chipRgba: readonly [number, number, number, number],
  fg: readonly [number, number, number],
  backdrop: readonly [number, number, number],
): number {
  const alpha = chipRgba[3];
  const blended: [number, number, number] = [
    chipRgba[0] * alpha + backdrop[0] * (1 - alpha),
    chipRgba[1] * alpha + backdrop[1] * (1 - alpha),
    chipRgba[2] * alpha + backdrop[2] * (1 - alpha),
  ];
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(blended);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}
