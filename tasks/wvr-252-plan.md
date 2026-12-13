# Execution Plan: WVR-252 — Credit-Gated Top-Five Switch, Teacher-Forced Switch & Condensed UI

**Task Tracker:** Linear `WVR-252` (tandem updates on `WVR-231`, team `WVR`, project `Weavr Clean Rebuild`).
**Branch:** `jachiikemadubuko/wvr-231-rebuild-phase-6-workflow-4-mnemonic`.

## Confirmed Decisions (`1y 2a 3a 4a`)
1. **`1y` — Migration `012` approved for Neon:** Extend `public.students` (`switch_credits`) and `public.student_group_switch_requests` (`kind`, nullable `to_pack_id`, `scheduled`/`awaiting_pick` statuses), add `submit_forced_switch_pick` RPC in `db/migrations/012_credit_gate_and_forced_switch.sql`, verify with PGlite (`node scripts/test-migrations.mjs`), and apply to Neon (`node scripts/migrate.mjs`).
2. **`2a` — Reuse 6 canonical DB packs & `Cosmo`:** Keep `Space`, `Animals`, `Cooking`, `Video Games`, `Music`, `Fashion` and showcase student `Cosmo` (zero guard-list names in WVR-252 code/fixtures/student view).
3. **`3a` — Mixed clean-seed credits:** Seed `Cosmo` (`4/10` locked) and struggling students below fixture target `10`; seed `Astra`/`Zoe` at `10/10` ready. Deterministic test hook via `POST /api/demo { action: "set_credits" }`.
4. **`4a` — Cross-app AI-slop subheader cleanup & condensed UI:** Remove filler subheaders and condense student header + Top Five + Trophy Bag + teacher room modals/tables/charts.

## Checklist
- [x] Task 1: Linear `WVR-252` -> `In Progress`, tandem start note on `WVR-231`, `tasks/wvr-252-plan.md`
- [x] Task 2: Domain state machine, credit gate, force switch, timeline & must-NOT-say (`tests/unit/switch-requests.test.ts`, `src/lib/switch-requests/model.ts`)
- [x] Task 3: Migration `012`, PGlite RLS/RPC suite, seed fixtures & Neon apply
- [x] Task 4: Server data loaders & API routes (`force`, `switch-pick`, `apply-boundary`, `demo`)
- [x] Task 5: Condensed student Top Five hybrid UI, inline credit bar, force pick & subheader purge
- [x] Task 6: Teacher `ForceSwitchModal`, `SwitchTimeline`, & cross-app subheader cleanup
- [x] Task 7: Desktop Playwright E2E suite (`e2e/trophy-bag-switch.spec.ts`), build, server restart on `127.0.0.1:3001`, full verification, local commit & Linear `Done`
