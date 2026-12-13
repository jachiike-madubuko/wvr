# Execution Plan: WVR-231 — Mnemonic Trophy Bag, 5-Slot Avatar Rig & Interest-Switch Approval Loop (v4 Locked)

**Task Tracker:** Linear `WVR-231` (team `WVR`, project `Weavr Clean Rebuild`).
**Branch:** `jachiikemadubuko/wvr-231-rebuild-phase-6-workflow-4-mnemonic` (branched from `cc624e5`).

## Confirmed Decisions (`1y 2y 3b 4y`)
1. **`1y` — Migration `010` approved for Neon:** Extend `public.student_collectibles` + create `public.student_group_switch_requests` + capability RPCs in `db/migrations/010_trophy_bag_and_switch_requests.sql`, verify with PGlite (`npm run verify:db`), and apply to Neon (`npm run db:migrate`).
2. **`2y` — Replace legacy 3-slot `CollectibleInventory`:** Replace with the locked v4 5-slot WVR-227 Trophy Bag (non-clickable tiles per OQ-4, `"Avatar · what you wear now"`). Delete `CollectibleInventory.tsx`, delete `src/app/api/student-path/[token]/collectibles/route.ts`, drop `public.save_student_collectible(...)`, and sync unit/E2E assertions.
3. **`3b` — Reuse existing 6 DB `context_packs`:** Deterministic 6-pack ring: `pack_space ↔ pack_animals ↔ pack_cooking ↔ pack_video_games ↔ pack_music ↔ pack_fashion ↔ pack_space`.
4. **`4y` — Showcase student `Cosmo` & branch off `cc624e5`:** Seed `Cosmo` with the v4 Trophy Bag fixture (10 tiles: 3 Social Capes with Red equipped, Number Helmet equipped, Comeback Visor owned, Planet Badge equipped, Streak Boots owned/unequipped, Traveler Star / Word Gloves / Art Brush locked). Never reference guard-list names in WVR-231 code/fixtures/tests.

## Checklist
- [x] Task 0: Branch setup, `tasks/wvr-231-plan.md`, and Linear `WVR-231` → `In Progress`
- [x] Task 1: WVR-227 catalog, equipped invariant & contrast helper (`tests/unit/collectibles.test.ts`, `src/lib/collectibles/catalog.ts`)
- [x] Task 2: Switch-request state machine, 6-pack ring adjacency & validators (`tests/unit/switch-requests.test.ts`, `src/lib/switch-requests/model.ts`)
- [x] Task 3: Migration `010`, PGlite RLS/concurrency tests, demo seed sync & Neon apply
- [x] Task 4: Server data access & API routes (student submit, teacher decide, boundary hook)
- [x] Task 5: Shared 5-slot avatar rig, `TrophyBagPanel`, skinned request button & `BlockFlip` integration
- [x] Task 6: Teacher Galaxy pending badge, `SwitchApprovalModal` & `StudentProfileRoom` sync
- [x] Task 7: Desktop Playwright E2E suite (`e2e/trophy-bag-switch.spec.ts`), legacy E2E sync, `npm run verify:all`, local commit & Linear `Done`
