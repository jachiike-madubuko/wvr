# Implementation Plan: Space & Animals Math Games for Weavr Demo Blocks

1. **Task 1 (`station-luna-math`)**: Build Space world `library/worlds/station-luna/` and game `games/station-luna-math/` in ICM Factory reusing `g2-3` + `ccss-2.OA.A.1`.
2. **Task 2 (`clover-meadow-math`)**: Build Animals world `library/worlds/clover-meadow/` and game `games/clover-meadow-math/` in ICM Factory reusing `g2-3` + `ccss-2.OA.A.1`.
3. **Task 3 (ICM Verification)**: Add no-intro guard to `playtest.test.ts`, run `preflight.sh`, and run full `npm run verify` for `station-luna-math`, `clover-meadow-math`, and `ships-echo`.
4. **Task 4 (Vendor & Packs)**: Pin `pixi.js@8.22.0` in `wvr`, vendor engine + both games, add `pack-station-luna-math.ts`, `pack-clover-meadow-math.ts`, and `tests/unit/stack-math-packs.test.ts`.
5. **Task 5 (Embed in Demo Blocks)**: Build `StackMathGame.tsx`, wire `game.math` + `gameSlug` in `space-pins.ts`, `world/types.ts`, `world/fixtures.ts`, `deck.ts`, `world-adapter.ts`, `BlockActivityCard.tsx`, and `BlockFlip.tsx`.
6. **Task 6 (E2E & Test Server)**: Update `student-blocks.test.ts` and `student-blocks.spec.ts`, run `npm run verify:all`, write ICM `05_ship/ship-log.md`, and start/verify the live test server on `http://127.0.0.1:3000`.
