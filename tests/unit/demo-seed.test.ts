import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { describe, expect, test } from "vitest";
import { dayPace, pacePercents } from "@/domain/pace/pace";
import {
  assertSafeDemoEnv,
  clearDemoData,
  DEMO_CLASS_ID,
  DEMO_IDS,
  seedDemoProfile,
  uuidv5,
} from "@/lib/demo/seed";
import { buildPaceSessions } from "@/lib/room/data";

const MIGRATIONS_DIR = resolve(process.cwd(), "db", "migrations");

async function createMigratedDb() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(`
    create schema if not exists extensions;
    create extension if not exists pgcrypto with schema extensions;
    grant usage on schema extensions to public;
    create role weavr_app nologin noinherit;
    grant usage on schema public to weavr_app;
    alter default privileges in schema public grant select, insert, update, delete on tables to weavr_app;
    set search_path to public, extensions;
  `);
  const files = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    await db.exec(readFileSync(join(MIGRATIONS_DIR, file), "utf8"));
  }
  return db;
}

describe("demo seed pipeline (UUIDv5, prod guards, idempotency, safe purge)", () => {
  test("uuidv5 produces deterministic RFC 4122 v5 UUIDs", () => {
    const a = uuidv5("weaver:student:nebula-stalled");
    const b = uuidv5("weaver:student:nebula-stalled");
    const c = uuidv5("weaver:student:astra-fast-track");
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  test("assertSafeDemoEnv blocks pooled URLs and production environments/hosts", () => {
    expect(() =>
      assertSafeDemoEnv({
        DATABASE_URL_UNPOOLED: "postgresql://u:p@ep-abc-pooler.us-east-2.aws.neon.tech/neondb",
      }),
    ).toThrow(/pooled/i);

    expect(() =>
      assertSafeDemoEnv({
        DATABASE_URL_UNPOOLED: "postgresql://u:p@ep-abc.us-east-2.aws.neon.tech/neondb",
        VERCEL_ENV: "production",
      }),
    ).toThrow(/production/i);

    const allowedVercelProd = assertSafeDemoEnv({
      DATABASE_URL_UNPOOLED: "postgresql://u:p@ep-demo.us-east-2.aws.neon.tech/neondb",
      VERCEL_ENV: "production",
      WEAVR_ALLOW_DEMO_CONTROLS: "true",
    });
    expect(allowedVercelProd.directUrl).toContain("ep-demo");

    expect(() =>
      assertSafeDemoEnv({
        DATABASE_URL_UNPOOLED: "postgresql://u:p@prod-db.example.com/neondb",
        VERCEL_ENV: "production",
        WEAVR_ALLOW_DEMO_CONTROLS: "true",
      }),
    ).toThrow(/production host/i);

    expect(() =>
      assertSafeDemoEnv({
        DATABASE_URL_UNPOOLED: "postgresql://u:p@ep-demo.us-east-2.aws.neon.tech/neondb",
        WEAVR_ENV: "production",
        WEAVR_ALLOW_DEMO_CONTROLS: "true",
      }),
    ).toThrow(/WEAVR_ENV=production/i);

    expect(() =>
      assertSafeDemoEnv({
        DATABASE_URL_UNPOOLED: "postgresql://u:p@prod-db.example.com/neondb",
      }),
    ).toThrow(/production host/i);

    const safe = assertSafeDemoEnv({
      DATABASE_URL_UNPOOLED: "postgresql://u:p@ep-demo.us-east-2.aws.neon.tech/neondb",
    });
    expect(safe.directUrl).toContain("ep-demo");
  });

  test("double-running each profile is idempotent, profile swap cleans extras, and clear preserves real students", async () => {
    const db = await createMigratedDb();

    // 1. Run sales_walkthrough twice consecutively
    const s1 = await seedDemoProfile(db, "sales_walkthrough");
    const countsAfterFirstSales = {
      students: (await db.query<{ n: number }>("select count(*)::int as n from public.students")).rows[0]!.n,
      events: (await db.query<{ n: number }>("select count(*)::int as n from public.block_events")).rows[0]!.n,
      checkins: (await db.query<{ n: number }>("select count(*)::int as n from public.student_sel_checkins")).rows[0]!.n,
      collectibles: (await db.query<{ n: number }>("select count(*)::int as n from public.student_collectibles")).rows[0]!.n,
    };
    const s2 = await seedDemoProfile(db, "sales_walkthrough");
    const countsAfterSecondSales = {
      students: (await db.query<{ n: number }>("select count(*)::int as n from public.students")).rows[0]!.n,
      events: (await db.query<{ n: number }>("select count(*)::int as n from public.block_events")).rows[0]!.n,
      checkins: (await db.query<{ n: number }>("select count(*)::int as n from public.student_sel_checkins")).rows[0]!.n,
      collectibles: (await db.query<{ n: number }>("select count(*)::int as n from public.student_collectibles")).rows[0]!.n,
    };

    expect(s1.studentCount).toBe(8);
    expect(s2.studentCount).toBe(8);
    expect(countsAfterSecondSales).toEqual(countsAfterFirstSales);
    expect(s2.studentIds.pulsar).toBe(DEMO_IDS.students.pulsar);

    // 1b. Varied Top 5 interests across all 8 seeded students (and all 6 canonical packs excluded by >=1 student)
    const ALL_PACKS = [
      "pack_space",
      "pack_animals",
      "pack_cooking",
      "pack_video_games",
      "pack_music",
      "pack_fashion",
    ] as const;
    const topRows = (
      await db.query<{ first_name: string; pack_id: string; top_interest_pack_ids: string[]; switch_credits: number }>(
        `select s.first_name, m.pack_id, s.top_interest_pack_ids, s.switch_credits
           from public.students s
           join public.group_memberships m on m.student_id = s.id
          where s.is_demo = true
          order by s.sort_key`,
      )
    ).rows;
    expect(topRows).toHaveLength(8);
    expect(topRows.find((r) => r.first_name === "Cosmo")?.switch_credits).toBe(4);
    expect(topRows.find((r) => r.first_name === "Astra")?.switch_credits).toBe(10);
    expect(topRows.find((r) => r.first_name === "Zoe")?.switch_credits).toBe(10);
    const omittedByAll = new Set<string>();
    const rankings = new Set<string>();
    const coreOmitted = new Set<string>();
    for (let i = 0; i < topRows.length; i += 1) {
      const row = topRows[i]!;
      expect(row.top_interest_pack_ids).toHaveLength(5);
      expect(new Set(row.top_interest_pack_ids).size).toBe(5);
      expect(row.top_interest_pack_ids).toContain(row.pack_id);
      rankings.add(row.top_interest_pack_ids.join(","));
      const omitted = ALL_PACKS.filter((p) => !row.top_interest_pack_ids.includes(p));
      expect(omitted).toHaveLength(1);
      omittedByAll.add(omitted[0]!);
      if (i < 4) coreOmitted.add(omitted[0]!);
    }
    expect(rankings.size).toBe(8);
    expect(omittedByAll.size).toBe(6);
    expect(coreOmitted.size).toBe(4);

    // 2. Insert a real (is_demo = false) student before switching profiles
    const realId = "99999999-9999-4999-8999-999999999901";
    await db.query(
      "insert into public.students (id, class_id, first_name, sort_key, is_demo) values ($1, $2, 'Sam', 99, false)",
      [realId, DEMO_CLASS_ID],
    );

    // 3. Switch to interactive_onboarding twice consecutively
    await seedDemoProfile(db, "interactive_onboarding");
    await seedDemoProfile(db, "interactive_onboarding");

    const onboardingRows = (
      await db.query<{ id: string; first_name: string; is_demo: boolean }>(
        "select id, first_name, is_demo from public.students order by sort_key",
      )
    ).rows;
    expect(onboardingRows.filter((r) => r.is_demo).map((r) => r.first_name)).toEqual([
      "Nebula",
      "Maya",
      "Cosmo",
      "Astra",
    ]);
    expect(onboardingRows.some((r) => r.first_name === "Pulsar")).toBe(false);
    expect(onboardingRows.some((r) => r.id === realId && !r.is_demo)).toBe(true);

    // 4. Clear Demo Data removes strictly is_demo = true rows while preserving real student
    const cleared = await clearDemoData(db);
    expect(cleared.deletedStudents).toBe(4);
    expect(cleared.preservedRealStudents).toBe(1);

    const remaining = (
      await db.query<{ id: string; first_name: string; is_demo: boolean }>(
        "select id, first_name, is_demo from public.students",
      )
    ).rows;
    expect(remaining).toEqual([{ id: realId, first_name: "Sam", is_demo: false }]);

    // 5. Analytics events logged with is_demo = true
    const analytics = (
      await db.query<{ name: string; is_demo: boolean }>(
        "select name, is_demo from public.events order by id",
      )
    ).rows;
    expect(analytics.length).toBeGreaterThanOrEqual(4);
    expect(analytics.every((a) => a.is_demo)).toBe(true);
  }, 60_000);

  test("weekday demo fixtures produce mixed pace bands across multiple days, survive profile switch, and clear cleanly", async () => {
    const db = await createMigratedDb();
    await seedDemoProfile(db, "sales_walkthrough");

    const students = (
      await db.query<{ id: string; first_name: string }>(
        "select id, first_name from public.students where is_demo = true",
      )
    ).rows.map((s) => ({ id: s.id, firstName: s.first_name, packId: "pack_space", version: 1 }));

    const blocks = (
      await db.query<{
        id: string;
        start_date: string;
        end_date: string;
        kind: "unit" | "lesson";
        status: string;
        title: string;
        subjects: string[];
      }>(
        `select id, to_char(start_date, 'YYYY-MM-DD') as start_date,
                to_char(end_date, 'YYYY-MM-DD') as end_date,
                kind, status, title, subjects
           from public.calendar_blocks
          where is_demo = true
          order by start_date asc`,
      )
    ).rows.map((b) => ({
      id: b.id,
      startDate: b.start_date,
      endDate: b.end_date,
      kind: b.kind,
      status: b.status,
      title: b.title,
      subjects: b.subjects,
      assignment: {},
    }));

    const tokens = (
      await db.query<{
        calendar_block_id: string;
        payload: { blocks?: { id: string; title: string; role?: string; durationSec?: number }[] };
      }>("select calendar_block_id, payload from public.student_path_tokens where is_demo = true")
    ).rows.map((t) => ({
      calendarBlockId: t.calendar_block_id,
      blocks: Array.isArray(t.payload?.blocks) ? t.payload.blocks : [],
    }));

    const pathSessions = (
      await db.query<{
        student_id: string;
        calendar_block_id: string;
        progress: { blockMs?: Record<string, number> };
      }>(
        `select s.student_id, t.calendar_block_id, s.progress
           from public.student_path_sessions s
           join public.student_path_tokens t on t.id = s.path_token_id
          where s.is_demo = true`,
      )
    ).rows.map((ps) => ({
      studentId: ps.student_id,
      calendarBlockId: ps.calendar_block_id,
      blockMs: ps.progress?.blockMs ?? {},
    }));

    const blockEvents = (
      await db.query<{ student_id: string; block_id: string; duration_sec: number; status: string }>(
        "select student_id, block_id, duration_sec, status from public.block_events where is_demo = true",
      )
    ).rows.map((e) => ({
      studentId: e.student_id,
      blockId: e.block_id,
      durationSec: e.duration_sec,
      status: e.status,
    }));

    const sessions = buildPaceSessions({ students, blocks, tokens, pathSessions, blockEvents });
    const lessonDates = [...new Set(blocks.filter((b) => b.kind === "lesson").map((b) => b.startDate))];
    expect(lessonDates.length).toBeGreaterThanOrEqual(5);

    const mixedDays: string[] = [];
    for (const date of lessonDates) {
      const pace = dayPace({ date, blocks, students, sessions });
      if (pace.empty) continue;
      const pct = pacePercents(pace);
      const nonZeroBands = [pct.ahead, pct.on, pct.behind].filter((v) => v > 0).length;
      expect(nonZeroBands).toBeGreaterThanOrEqual(2);
      mixedDays.push(date);
    }
    expect(mixedDays.length).toBeGreaterThanOrEqual(2);

    // Profile switch preserves weekday lesson blocks
    const countBefore = (
      await db.query<{ n: number }>(
        "select count(*)::int as n from public.calendar_blocks where kind = 'lesson' and is_demo = true",
      )
    ).rows[0]!.n;
    await seedDemoProfile(db, "interactive_onboarding");
    const countAfterSwitch = (
      await db.query<{ n: number }>(
        "select count(*)::int as n from public.calendar_blocks where kind = 'lesson' and is_demo = true",
      )
    ).rows[0]!.n;
    expect(countAfterSwitch).toBe(countBefore);

    // Clear removes all demo weekday lesson blocks & sessions
    await clearDemoData(db);
    const remainingBlocks = (
      await db.query<{ n: number }>(
        "select count(*)::int as n from public.calendar_blocks where is_demo = true",
      )
    ).rows[0]!.n;
    const remainingSessions = (
      await db.query<{ n: number }>(
        "select count(*)::int as n from public.student_path_sessions where is_demo = true",
      )
    ).rows[0]!.n;
    expect(remainingBlocks).toBe(0);
    expect(remainingSessions).toBe(0);
  }, 30_000);
});
