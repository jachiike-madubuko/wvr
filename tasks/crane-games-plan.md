# Implementation Plan: 10x Crane/Beaver-Dam Interactive Math Games (`crane-move`)

1. **Task 1 (Engine + `crane-move`)**: Add `keyup` + `blockId` to `scene.ts` / `mount.ts`, `FillGradient` + `CraneArt` + `mechanic: 'crane-move'` to `types.ts` / `kit.ts` / `load.ts` / `play.ts`, build `mechanics/craneMove.ts` (directional keys + auto-grab/auto-drop + tap fallback), wire `TaskScene.ts` / `guessVerify.ts` / `StackTitleScene.ts`.
2. **Task 2 (ICM Docs)**: Document `crane-move`, `FillGradient`, `CraneArt`, `hasHook`, `overrides.mechanic` in `mechanics-catalog.md`, `layer-contract.md`, `engine-backlog.md`.
3. **Task 3 (Space Cargo Crane)**: Upgrade `station-luna` + `station-luna-math` with `FillGradient` hangar, beveled cargo crates/pallets, overhead gantry crane, and `mechanic: "crane-move"`.
4. **Task 4 (Animals Beaver Dam)**: Build `beaver-dam` + `beaver-dam-math` with `FillGradient` river valley, cedar logs/rafts, interwoven dam, animated Bucky the Beaver carrier, and `mechanic: "crane-move"`.
5. **Task 5 (ICM Verify)**: Add `T-09` crane e2e test, guard `T-08` on `siteId === 'gloom'`, run `preflight.sh` + `npm run verify` for `station-luna-math`, `beaver-dam-math`, `ships-echo`.
6. **Task 6 (Weavr Embed)**: Vendor both games, add `pack-beaver-dam-math.ts`, update `StackMathGame.tsx` (`blockId: "b3-missing"`), `space-pins.ts`, `fixtures.ts`, `BlockActivityCard.tsx`.
7. **Task 7 (Verify & Server)**: Update unit & E2E tests, run `npm run verify:all`, write ship logs, restart `http://127.0.0.1:3000`.
