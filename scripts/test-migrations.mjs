#!/usr/bin/env node
/**
 * Applies every migration in db/migrations/ to Postgres in WASM (PGlite) under
 * Neon's exact least-privilege role model (`weavr_app` + `app.teacher_id`),
 * then asserts tenant isolation, first-name-only constraints, anonymous
 * capability path security, and optimistic concurrency.
 */

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS_DIR = join(ROOT, "db", "migrations");
const SEED_PATH = join(ROOT, "db", "seed.sql");

const TEACHER_A = "11111111-1111-4111-8111-111111111111";
const TEACHER_B = "22222222-2222-4222-8222-222222222222";
const ORG_A = "33333333-3333-4333-8333-333333333333";
const CLASS_A = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const CLASS_B = "99999999-9999-4999-8999-999999999999";
const STUDENT_A = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const STUDENT_B = "88888888-8888-4888-8888-888888888888";
const UNIT_A = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const LESSON_A = "ffffffff-ffff-4fff-8fff-ffffffffffff";
const SHA_PASS = "a".repeat(64);
const SHA_BLOCK = "b".repeat(64);

let passed = 0;
const failures = [];

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  ok   ${name}`);
  } catch (error) {
    failures.push({ name, message: error.message });
    console.log(`  FAIL ${name}\n         ${error.message.split("\n")[0]}`);
  }
}

async function refuses(db, sql, params, expected) {
  try {
    await db.query(sql, params);
  } catch (error) {
    if (!new RegExp(expected, "i").test(error.message)) {
      throw new Error(
        `refused, but for the wrong reason.\n  wanted /${expected}/\n  got:   ${error.message}`,
      );
    }
    return;
  }
  throw new Error(`statement was allowed but should have been refused: ${sql.trim()}`);
}

async function refusesCode(db, sql, params, code) {
  try {
    await db.query(sql, params);
  } catch (error) {
    if (error.code !== code) {
      throw new Error(`wanted SQLSTATE ${code}, got ${error.code}: ${error.message}`);
    }
    return;
  }
  throw new Error(`statement was allowed but should have been refused: ${sql.trim()}`);
}

async function asTeacher(db, uid, fn) {
  await db.exec(`set role weavr_app; select set_config('app.teacher_id', '${uid}', false);`);
  try {
    return await fn();
  } finally {
    await db.exec("reset role; select set_config('app.teacher_id', '', false);");
  }
}

async function asAnonApp(db, fn) {
  await db.exec("set role weavr_app; select set_config('app.teacher_id', '', false);");
  try {
    return await fn();
  } finally {
    await db.exec("reset role; select set_config('app.teacher_id', '', false);");
  }
}

const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(`
  create schema if not exists extensions;
  create extension if not exists pgcrypto with schema extensions;
  grant usage on schema extensions to public;

  create role weavr_app nologin noinherit;
  grant usage on schema public to weavr_app;
  alter default privileges in schema public
    grant select, insert, update, delete on tables to weavr_app;
  alter default privileges in schema public
    grant usage, select on sequences to weavr_app;
`);
await db.exec("set search_path to public, extensions");

const files = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort();
console.log(`\nApplying ${files.length} Neon migration(s) to Postgres (WASM)\n`);
for (const file of files) {
  try {
    await db.exec(readFileSync(join(MIGRATIONS_DIR, file), "utf8"));
    console.log(`  ok   ${file}`);
  } catch (error) {
    console.error(`  FAIL ${file}\n\n${error.message}\n`);
    process.exit(1);
  }
}

await db.exec(`
  insert into public.orgs (id, name) values ('${ORG_A}', 'District A');
  insert into public.teachers (id, display_name) values
    ('${TEACHER_A}', 'Teacher A'),
    ('${TEACHER_B}', 'Teacher B');
`);

// ---------------------------------------------------------------------------
console.log("\n1. Schema & First-Name-Only Invariants\n");
// ---------------------------------------------------------------------------

await check("all 6 PRD context packs are seeded with generation content", async () => {
  const rows = await db.query(`
    select id,
           jsonb_array_length(body -> 'quantities') as quantities,
           jsonb_array_length(body -> 'rate_pairs') as rate_pairs
    from public.context_packs
    where is_published
    order by id
  `);
  if (rows.rows.length !== 6) {
    throw new Error(`expected 6 published packs, found ${rows.rows.length}`);
  }
  for (const p of rows.rows) {
    if (p.quantities < 3 || p.rate_pairs < 2) {
      throw new Error(`pack ${p.id} underspecified: ${JSON.stringify(p)}`);
    }
  }
});

await check("empty context pack body is refused", () =>
  refuses(
    db,
    "insert into public.context_packs (id, label, body) values ('pack_empty_probe', 'Empty', '{}'::jsonb)",
    [],
    "context_packs_body_has_generation_content",
  ),
);

await check("assert_no_student_pii_columns passes on real schema", async () => {
  await db.query("select public.assert_no_student_pii_columns()");
});

await check("assert_no_student_pii_columns catches disallowed PII column", async () => {
  await db.exec("create table public.tmp_bad (id int, student_email text, last_name text);");
  try {
    await refuses(
      db,
      "select public.assert_no_student_pii_columns()",
      [],
      "disallowed student PII columns",
    );
  } finally {
    await db.exec("drop table public.tmp_bad;");
  }
});

await check("first_name is refused on non-student tables", async () => {
  await db.exec("alter table public.recipes add column first_name text;");
  try {
    await refuses(
      db,
      "select public.assert_no_student_pii_columns()",
      [],
      "given-name columns are only allowed on public.students",
    );
  } finally {
    await db.exec("alter table public.recipes drop column first_name;");
  }
});

// ---------------------------------------------------------------------------
console.log("\n2. PII Gate & Append-Only Ledgers\n");
// ---------------------------------------------------------------------------

let passScanId;
let blockScanId;
let recipeAId;

await check("recipe with passing scan succeeds; blocked, foreign, or null scan refused", async () => {
  await asTeacher(db, TEACHER_A, async () => {
    passScanId = (
      await db.query(
        `insert into public.pii_scans (teacher_id, verdict, rule_id, scanned_text_sha256, scanner_version)
         values ($1, 'pass', null, $2, 'pii.v1') returning id`,
        [TEACHER_A, SHA_PASS],
      )
    ).rows[0].id;
    blockScanId = (
      await db.query(
        `insert into public.pii_scans (teacher_id, verdict, rule_id, scanned_text_sha256, scanner_version)
         values ($1, 'block', 'rule.email', $2, 'pii.v1') returning id`,
        [TEACHER_A, SHA_BLOCK],
      )
    ).rows[0].id;

    recipeAId = (
      await db.query(
        `insert into public.recipes (teacher_id, pii_scan_id, locked)
         values ($1, $2, '{"title":"Fractions"}'::jsonb) returning id`,
        [TEACHER_A, passScanId],
      )
    ).rows[0].id;

    await refuses(
      db,
      `insert into public.recipes (teacher_id, pii_scan_id, locked)
       values ($1, $2, '{"title":"Bad"}'::jsonb)`,
      [TEACHER_A, blockScanId],
      "verdict block",
    );

    await refuses(
      db,
      `insert into public.recipes (teacher_id, pii_scan_id, locked)
       values ($1, null, '{"title":"NoScan"}'::jsonb)`,
      [TEACHER_A],
      'verdict missing|null value in column "pii_scan_id"',
    );
  });

  await asTeacher(db, TEACHER_B, () =>
    refuses(
      db,
      `insert into public.recipes (teacher_id, pii_scan_id, locked)
       values ($1, $2, '{"title":"Stolen"}'::jsonb)`,
      [TEACHER_B, passScanId],
      "belongs to a different teacher",
    ),
  );
});

await check("pii_scans update refused as superuser; delete refused while referenced", async () => {
  await refuses(
    db,
    "update public.pii_scans set verdict = 'pass', rule_id = null where id = $1",
    [blockScanId],
    "append-only",
  );
  await refuses(
    db,
    "delete from public.pii_scans where id = $1",
    [passScanId],
    "violates foreign key constraint",
  );
});

await check("events and deletion_certificates are append-only even as superuser", async () => {
  await db.query(
    "insert into public.events (teacher_id, name, payload) values ($1, 'recipe.created', '{}'::jsonb)",
    [TEACHER_A],
  );
  await refuses(db, "update public.events set name = 'x.y'", [], "append-only");
  await refuses(db, "delete from public.events", [], "append-only");
  await refuses(db, "truncate public.events", [], "append-only");

  await db.query(
    `insert into public.deletion_certificates (subject_kind, subject_id, requested_at, rows_deleted)
     values ('teacher', $1, now(), '{"recipes":1}'::jsonb)`,
    [TEACHER_A],
  );
  await refuses(db, "update public.deletion_certificates set subject_kind = 'org'", [], "append-only");
  await refuses(db, "delete from public.deletion_certificates", [], "append-only");
  await refuses(db, "truncate public.deletion_certificates", [], "append-only");
});

await check("unknown context pack in variation_sets refused; known pack accepted", async () => {
  await asTeacher(db, TEACHER_A, async () => {
    await refuses(
      db,
      `insert into public.variation_sets (teacher_id, base_recipe_id, pack_ids, payload)
       values ($1, $2, array['pack_nonexistent'], '{}'::jsonb)`,
      [TEACHER_A, recipeAId],
      "unknown or unpublished context pack",
    );
    await db.query(
      `insert into public.variation_sets (teacher_id, base_recipe_id, pack_ids, payload)
       values ($1, $2, array['pack_space', 'pack_cooking'], '{"ok":true}'::jsonb)`,
      [TEACHER_A, recipeAId],
    );
  });
});

// ---------------------------------------------------------------------------
console.log("\n3. Multi-Tenant RLS & Privilege Isolation (weavr_app)\n");
// ---------------------------------------------------------------------------

await check("every base table in public has RLS enabled", async () => {
  const rows = await db.query(`
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and not c.relrowsecurity
    order by c.relname
  `);
  if (rows.rows.length > 0) {
    throw new Error(`tables without RLS: ${rows.rows.map((r) => r.relname).join(", ")}`);
  }
});

await check("teacher A creates class, first-name-only student, calendar, and SEL profile; email first_name refused", async () => {
  await asTeacher(db, TEACHER_A, async () => {
    await db.query(
      "insert into public.classes (id, teacher_id, name, grade, nav_layout) values ($1, $2, 'Room 204', 2, 'top')",
      [CLASS_A, TEACHER_A],
    );
    await refuses(
      db,
      "insert into public.students (class_id, first_name) values ($1, 'kid@school.edu')",
      [CLASS_A],
      "violates check constraint",
    );
    await db.query(
      "insert into public.students (id, class_id, first_name, sort_key) values ($1, $2, 'Maya', 0)",
      [STUDENT_A, CLASS_A],
    );
    await db.query(
      `insert into public.calendar_blocks (id, class_id, teacher_id, start_date, end_date, subjects, kind, title)
       values ($1, $2, $3, '2026-09-01', '2026-09-05', array['math'], 'unit', 'Fractions')`,
      [UNIT_A, CLASS_A, TEACHER_A],
    );
    await db.query(
      `insert into public.calendar_blocks (id, class_id, teacher_id, start_date, end_date, subjects, kind, title, unit_id)
       values ($1, $2, $3, '2026-09-01', '2026-09-01', array['math'], 'lesson', 'Halves', $4)`,
      [LESSON_A, CLASS_A, TEACHER_A, UNIT_A],
    );
    await db.query(
      "insert into public.student_wheel_answers (student_id, item_id, option_id) values ($1, 'hard', 'keeps')",
      [STUDENT_A],
    );
    await db.query(
      "insert into public.student_sel_checkins (student_id, period, mood, level) values ($1, 'am', 'calm', 4)",
      [STUDENT_A],
    );
    await db.query(
      "insert into public.student_action_threads (student_id, kind, messages) values ($1, 'iv', '[]'::jsonb)",
      [STUDENT_A],
    );
  });
});

await check("unset app.teacher_id sees 0 rows across every base table in public", async () => {
  const tables = (
    await db.query(`
      select c.relname
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r'
      order by c.relname
    `)
  ).rows.map((r) => r.relname);

  await asAnonApp(db, async () => {
    for (const tbl of tables) {
      const res = await db.query(`select count(*)::int as n from public.${tbl}`);
      if (res.rows[0].n !== 0) {
        throw new Error(`unset session saw ${res.rows[0].n} row(s) in public.${tbl}`);
      }
    }
  });
});

await check("teacher B sees 0 rows across all tenant tables and cannot mutate teacher A data", async () => {
  await db.exec(`
    insert into public.classes (id, teacher_id, name, grade) values ('${CLASS_B}', '${TEACHER_B}', 'Room B', 3);
    insert into public.students (id, class_id, first_name, sort_key) values ('${STUDENT_B}', '${CLASS_B}', 'Bo', 0);
  `);

  await asTeacher(db, TEACHER_B, async () => {
    const tenantQueries = [
      ["classes", `select id from public.classes where id = '${CLASS_A}'`],
      ["students", `select id from public.students where id = '${STUDENT_A}'`],
      ["recipes", "select id from public.recipes"],
      ["variation_sets", "select id from public.variation_sets"],
      ["calendar_blocks", "select id from public.calendar_blocks"],
      ["student_path_tokens", "select id from public.student_path_tokens"],
      ["student_path_sessions", "select id from public.student_path_sessions"],
      ["block_events", "select id from public.block_events"],
      ["student_wheel_answers", "select id from public.student_wheel_answers"],
      ["student_wheel_scores", "select student_id from public.student_wheel_scores"],
      ["student_sel_checkins", "select id from public.student_sel_checkins"],
      ["student_action_threads", "select id from public.student_action_threads"],
    ];
    for (const [label, q] of tenantQueries) {
      const res = await db.query(q);
      if (res.rows.length !== 0) {
        throw new Error(`teacher B saw ${res.rows.length} row(s) in ${label}`);
      }
    }

    await refuses(
      db,
      "insert into public.students (class_id, first_name) values ($1, 'Intruder')",
      [CLASS_A],
      "row-level security",
    );
    await refuses(
      db,
      `insert into public.variation_sets (teacher_id, base_recipe_id, pack_ids, payload)
       values ($1, $2, array['pack_space'], '{}'::jsonb)`,
      [TEACHER_B, recipeAId],
      "row-level security",
    );
    await refuses(
      db,
      `insert into public.calendar_blocks (class_id, teacher_id, start_date, end_date, subjects, kind, title)
       values ($1, $2, '2026-09-01', '2026-09-01', array['math'], 'lesson', 'Hijack')`,
      [CLASS_A, TEACHER_B],
      "row-level security|must belong to teacher_id",
    );
    await refuses(
      db,
      "insert into public.student_wheel_answers (student_id, item_id, option_id) values ($1, 'partner', 'solo')",
      [STUDENT_A],
      "row-level security",
    );
    await refuses(
      db,
      "insert into public.student_sel_checkins (student_id, period, mood, level) values ($1, 'pm', 'tired', 2)",
      [STUDENT_A],
      "row-level security",
    );
    await refuses(
      db,
      "insert into public.student_action_threads (student_id, kind, messages) values ($1, 'sel', '[]'::jsonb)",
      [STUDENT_A],
      "row-level security",
    );
  });
});

await check("teacher cannot self-assign org_id on insert or update", () =>
  asTeacher(db, TEACHER_A, async () => {
    await refuses(
      db,
      "update public.teachers set org_id = $1 where id = $2",
      [ORG_A, TEACHER_A],
      "org membership is assigned out of band",
    );
    const NEW_T = "44444444-4444-4444-8444-444444444444";
    await refuses(
      db,
      "insert into public.teachers (id, org_id) values ($1, $2)",
      [NEW_T, ORG_A],
      "org membership is assigned out of band|row-level security",
    );
  }),
);

await check("calendar hierarchy prevents unit parent, self parent, and cross-class nesting", () =>
  asTeacher(db, TEACHER_A, async () => {
    await refuses(
      db,
      `insert into public.calendar_blocks (class_id, teacher_id, start_date, end_date, subjects, kind, unit_id)
       values ($1, $2, '2026-09-01', '2026-09-02', array['math'], 'unit', $3)`,
      [CLASS_A, TEACHER_A, UNIT_A],
      "calendar_blocks_unit_kind_no_parent",
    );
    await refuses(
      db,
      "update public.calendar_blocks set unit_id = id where id = $1",
      [LESSON_A],
      "calendar_blocks_no_self_parent|unit_id must reference a unit",
    );
  }),
);

// ---------------------------------------------------------------------------
console.log("\n4. Anonymous Capability Paths & Telemetry (/s/[token])\n");
// ---------------------------------------------------------------------------

await check("malformed token_hash is refused", () =>
  asTeacher(db, TEACHER_A, () =>
    refuses(
      db,
      `insert into public.student_path_tokens (token_hash, calendar_block_id, variation_id, payload, expires_at)
       values ('not-a-sha256', $1, 'v1', '{}'::jsonb, now() + interval '1 day')`,
      [LESSON_A],
      "violates check constraint",
    ),
  ),
);

await check("anon capability path opens unexpired token, strips unknown keys, and caps blockMs", async () => {
  const hash = (await db.query("select encode(digest('tok-live', 'sha256'), 'hex') as h")).rows[0].h;
  const expiredHash = (await db.query("select encode(digest('tok-expired', 'sha256'), 'hex') as h")).rows[0].h;

  await asTeacher(db, TEACHER_A, async () => {
    await db.query(
      `insert into public.student_path_tokens (token_hash, calendar_block_id, variation_id, payload, expires_at)
       values ($1, $2, 'var_space', '{"blocks":[{"id":"hook"}]}'::jsonb, now() + interval '2 days')`,
      [hash, LESSON_A],
    );
    await db.query(
      `insert into public.student_path_tokens (token_hash, calendar_block_id, variation_id, payload, expires_at)
       values ($1, $2, 'var_old', '{"blocks":[]}'::jsonb, now() - interval '1 minute')`,
      [expiredHash, LESSON_A],
    );
  });

  await asAnonApp(db, async () => {
    const opened = (await db.query("select public.open_student_path($1) as p", [hash])).rows[0].p;
    if (!opened || opened.variationId !== "var_space") {
      throw new Error(`expected var_space, got ${JSON.stringify(opened)}`);
    }
    const expired = (await db.query("select public.open_student_path($1) as p", [expiredHash])).rows[0].p;
    if (expired !== null) {
      throw new Error(`expired token must return null, got ${JSON.stringify(expired)}`);
    }

    const roster = (await db.query("select public.open_student_path_roster($1) as r", [hash])).rows[0].r;
    if (!Array.isArray(roster) || roster.length !== 1 || roster[0].firstName !== "Maya" || Object.keys(roster[0]).length !== 2) {
      throw new Error(`unexpected roster shape: ${JSON.stringify(roster)}`);
    }

    await db.query("select public.save_student_path_progress($1, $2::jsonb)", [
      hash,
      JSON.stringify({ completedBlockIds: ["hook"], blockMs: { hook: 99_999_999 }, evil: true }),
    ]);
    const saved = (
      await db.query("select public.save_student_path_progress($1, $2::jsonb) as p", [
        hash,
        JSON.stringify({ completedBlockIds: ["hook"], blockMs: { hook: 500 } }),
      ])
    ).rows[0].p;

    if (saved.evil !== undefined || saved.blockMs?.hook !== 14_400_500) {
      throw new Error(`unexpected progress merge: ${JSON.stringify(saved)}`);
    }

    await db.query("select public.save_student_path_session($1, $2, $3::jsonb)", [
      hash,
      STUDENT_A,
      JSON.stringify({
        completedBlockIds: ["hook"],
        blockMs: { hook: 1000 },
        blockEvents: [
          { blockId: "hook", subject: "hook", attempts: 1, durationSec: 120, errorLog: [] },
          { blockId: "math_1", subject: "math", attempts: 4, durationSec: 210, errorLog: ["wrong numerator"] },
        ],
      }),
    ]);

    await refuses(
      db,
      "select public.save_student_path_session($1, $2, $3::jsonb)",
      [hash, STUDENT_B, JSON.stringify({ completedBlockIds: [], blockMs: { hook: 1 } })],
      "student not on this class",
    );
  });

  const events = await asTeacher(db, TEACHER_A, () =>
    db.query("select block_id, status, attempts, duration_sec from public.block_events where student_id = $1 order by block_id", [STUDENT_A]),
  );
  const byId = Object.fromEntries(events.rows.map((r) => [r.block_id, r]));
  if (byId.hook?.status !== "completed" || byId.math_1?.status !== "struggling") {
    throw new Error(`unexpected block_events: ${JSON.stringify(events.rows)}`);
  }
});

// ---------------------------------------------------------------------------
console.log("\n5. Optimistic Concurrency (move_student_group)\n");
// ---------------------------------------------------------------------------

const gmMove = (pack, version) =>
  db.query("select public.move_student_group($1, $2, $3) as v", [STUDENT_A, pack, version]);
const gmEvents = async () =>
  (await db.query("select * from public.group_membership_events where student_id = $1 order by created_at, id", [STUDENT_A])).rows;

await check("first move inserts row at version 1", () =>
  asTeacher(db, TEACHER_A, async () => {
    const v = (await gmMove("pack_space", 0)).rows[0].v;
    if (v !== 1) throw new Error(`expected 1, got ${v}`);
    const ev = await gmEvents();
    if (ev.length !== 1 || ev[0].from_pack_id !== null || ev[0].to_pack_id !== "pack_space") {
      throw new Error(`bad first event: ${JSON.stringify(ev)}`);
    }
  }),
);

await check("second move bumps version to 2 and logs from/to", () =>
  asTeacher(db, TEACHER_A, async () => {
    const v = (await gmMove("pack_cooking", 1)).rows[0].v;
    if (v !== 2) throw new Error(`expected 2, got ${v}`);
    const ev = await gmEvents();
    const last = ev[ev.length - 1];
    if (ev.length !== 2 || last.from_pack_id !== "pack_space" || last.to_pack_id !== "pack_cooking") {
      throw new Error(`bad second event: ${JSON.stringify(last)}`);
    }
  }),
);

await check("stale version raises VERSION_CONFLICT (SQLSTATE 40001)", () =>
  asTeacher(db, TEACHER_A, async () => {
    await refusesCode(db, "select public.move_student_group($1, 'pack_space', 1)", [STUDENT_A], "40001");
    await refusesCode(db, "select public.move_student_group($1, 'pack_space', 0)", [STUDENT_A], "40001");
  }),
);

await check("same-pack move is a no-op", () =>
  asTeacher(db, TEACHER_A, async () => {
    const before = (await gmEvents()).length;
    const v = (await gmMove("pack_cooking", 2)).rows[0].v;
    if (v !== 2) throw new Error(`expected 2, got ${v}`);
    if ((await gmEvents()).length !== before) throw new Error("same-pack move wrote an event");
  }),
);

await check("teacher B cannot move or read teacher A memberships; unset session refused", async () => {
  await asTeacher(db, TEACHER_B, async () => {
    await refuses(db, "select public.move_student_group($1, 'pack_space', 2)", [STUDENT_A], "not found|privilege");
    const m = (await db.query("select count(*)::int as n from public.group_memberships")).rows[0].n;
    const e = (await db.query("select count(*)::int as n from public.group_membership_events")).rows[0].n;
    if (m !== 0 || e !== 0) throw new Error(`teacher B saw memberships=${m}, events=${e}`);
  });
  await asAnonApp(db, () =>
    refuses(db, "select public.move_student_group($1, 'pack_space', 2)", [STUDENT_A], "teacher session required"),
  );
});

await check("group_membership_events cannot be updated or deleted by weavr_app", () =>
  asTeacher(db, TEACHER_A, async () => {
    const before = (await gmEvents()).length;
    const updRes = await db.query("update public.group_membership_events set to_pack_id = 'pack_space'");
    if ((updRes.affectedRows ?? 0) !== 0) {
      throw new Error(`weavr_app updated ${updRes.affectedRows} group_membership_events row(s)`);
    }
    const delRes = await db.query("delete from public.group_membership_events");
    if ((delRes.affectedRows ?? 0) !== 0) {
      throw new Error(`weavr_app deleted ${delRes.affectedRows} group_membership_events row(s)`);
    }
    if ((await gmEvents()).length !== before) {
      throw new Error("group_membership_events count changed");
    }
  }),
);

// ---------------------------------------------------------------------------
console.log("\n5b. Student Collectibles (5-Slot + Variants) RLS & Capability RPCs\n");
// ---------------------------------------------------------------------------

await check("student_collectibles enforces 5-slot check, variants, one-equipped-per-slot, and RLS isolation", async () => {
  await asTeacher(db, TEACHER_A, async () => {
    // Legacy 3-slot name rejected
    await refuses(
      db,
      `insert into public.student_collectibles (student_id, item_id, variant, slot, equipped, milestone_id)
       values ($1, 'helmet_01', '', 'hat', true, 'm1')`,
      [STUDENT_A],
      "violates check constraint",
    );

    // 3 Social Capes in 'back': Red equipped, Gold & Teal owned
    await db.query(
      `insert into public.student_collectibles (student_id, item_id, variant, slot, equipped, milestone_id, recall_note)
       values
         ($1, 'cape_social', 'red',  'back', true,  'm3', 'Put spaceflight events in order'),
         ($1, 'cape_social', 'gold', 'back', false, 'm4', 'Matched landmarks to their countries'),
         ($1, 'cape_social', 'teal', 'back', false, 'm5', 'Put a day of school in time order'),
         ($1, 'boots_streak', '',    'feet', false, 'm6', 'Answered 3 in a row on the first try')`,
      [STUDENT_A],
    );

    // Duplicate (student_id, item_id, variant) rejected
    await refuses(
      db,
      `insert into public.student_collectibles (student_id, item_id, variant, slot, equipped, milestone_id)
       values ($1, 'cape_social', 'gold', 'back', false, 'm4')`,
      [STUDENT_A],
      "duplicate key|unique constraint",
    );

    // Second equipped item in the same slot rejected
    await refuses(
      db,
      `insert into public.student_collectibles (student_id, item_id, variant, slot, equipped, milestone_id)
       values ($1, 'cape_social', 'navy', 'back', true, 'm5')`,
      [STUDENT_A],
      "student_collectibles_one_equipped_per_slot_idx|duplicate key",
    );

    const rows = (
      await db.query(
        "select item_id, variant, equipped from public.student_collectibles where student_id = $1 order by item_id, variant",
        [STUDENT_A],
      )
    ).rows;
    if (rows.length !== 4) {
      throw new Error(`expected 4 collectibles for STUDENT_A, got ${JSON.stringify(rows)}`);
    }
  });

  await asTeacher(db, TEACHER_B, async () => {
    const rows = (
      await db.query("select count(*)::int as n from public.student_collectibles where student_id = $1", [STUDENT_A])
    ).rows[0].n;
    if (rows !== 0) {
      throw new Error(`teacher B saw ${rows} student_collectibles rows belonging to teacher A`);
    }
    await refuses(
      db,
      `insert into public.student_collectibles (student_id, item_id, variant, slot, equipped, milestone_id)
       values ($1, 'helmet_01', '', 'head', true, 'm1')`,
      [STUDENT_A],
      "row-level security",
    );
  });

  await asAnonApp(db, async () => {
    const rows = (await db.query("select count(*)::int as n from public.student_collectibles")).rows[0].n;
    if (rows !== 0) {
      throw new Error(`anon saw ${rows} student_collectibles rows`);
    }
    await refuses(
      db,
      `insert into public.student_collectibles (student_id, item_id, variant, slot, equipped, milestone_id)
       values ($1, 'helmet_01', '', 'head', true, 'm1')`,
      [STUDENT_A],
      "row-level security",
    );
  });
});

await check("anon get_student_collectibles returns variants, rejects invalid/expired hashes, and save_student_collectible is removed", async () => {
  const hash = (await db.query("select encode(digest('tok-live', 'sha256'), 'hex') as h")).rows[0].h;
  const expiredHash = (await db.query("select encode(digest('tok-expired', 'sha256'), 'hex') as h")).rows[0].h;

  const oldFn = (
    await db.query("select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'save_student_collectible'")
  ).rows;
  if (oldFn.length !== 0) {
    throw new Error("save_student_collectible should have been dropped in migration 010");
  }

  await asAnonApp(db, async () => {
    const invalidGet = (await db.query("select public.get_student_collectibles('bad-hash', null) as r")).rows[0].r;
    const expiredGet = (await db.query("select public.get_student_collectibles($1, null) as r", [expiredHash])).rows[0].r;
    if (invalidGet !== null || expiredGet !== null) {
      throw new Error(`invalid/expired get_student_collectibles must return null, got ${JSON.stringify({ invalidGet, expiredGet })}`);
    }

    const one = (await db.query("select public.get_student_collectibles($1, $2) as r", [hash, STUDENT_A])).rows[0].r;
    const redCape = one?.items?.find((i) => i.itemId === "cape_social" && i.variant === "red");
    const goldCape = one?.items?.find((i) => i.itemId === "cape_social" && i.variant === "gold");
    if (!redCape || redCape.equipped !== true || !goldCape || goldCape.equipped !== false) {
      throw new Error(`unexpected variant items from get_student_collectibles: ${JSON.stringify(one)}`);
    }
    if (!Array.isArray(one?.topInterests) || one.topInterests.length !== 5) {
      throw new Error(`expected 5 topInterests from get_student_collectibles, got ${JSON.stringify(one?.topInterests)}`);
    }
    if (one?.credits !== 4) {
      throw new Error(`expected default credits=4 from get_student_collectibles, got ${JSON.stringify(one?.credits)}`);
    }
  });
});

// ---------------------------------------------------------------------------
console.log("\n5c. Interest-Switch Requests RLS, Top-5 & Capability RPCs\n");
// ---------------------------------------------------------------------------

await check("student_group_switch_requests enforces RLS, one-open-per-student, Top-5 validation, and delayed apply", async () => {
  const hash = (await db.query("select encode(digest('tok-live', 'sha256'), 'hex') as h")).rows[0].h;
  const expiredHash = (await db.query("select encode(digest('tok-expired', 'sha256'), 'hex') as h")).rows[0].h;

  const adjFn = (
    await db.query("select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'is_adjacent_pack'")
  ).rows;
  if (adjFn.length !== 0) {
    throw new Error("is_adjacent_pack should have been dropped in migration 011");
  }

  // Ensure STUDENT_A is currently in pack_space and top_interest_pack_ids constraint rejects invalid lists
  await asTeacher(db, TEACHER_A, async () => {
    await db.query("select public.move_student_group($1, 'pack_space', 2)", [STUDENT_A]);
    for (const badList of [
      ["pack_space", "pack_animals", "pack_cooking", "pack_video_games"],
      ["pack_space", "pack_animals", "pack_cooking", "pack_video_games", "pack_music", "pack_fashion"],
      ["pack_space", "pack_space", "pack_cooking", "pack_video_games", "pack_music"],
      ["pack_space", "pack_animals", "pack_cooking", "pack_video_games", "pack_unknown"],
    ]) {
      await refuses(
        db,
        "update public.students set top_interest_pack_ids = $2 where id = $1",
        [STUDENT_A, badList],
        "students_top_interest_pack_ids_check",
      );
    }
  });

  await asAnonApp(db, async () => {
    const directRows = (await db.query("select count(*)::int as n from public.student_group_switch_requests")).rows[0].n;
    if (directRows !== 0) throw new Error(`anon saw ${directRows} switch request rows`);

    await refuses(
      db,
      `insert into public.student_group_switch_requests (student_id, class_id, from_pack_id, to_pack_id)
       values ($1, $2, 'pack_space', 'pack_animals')`,
      [STUDENT_A, CLASS_A],
      "row-level security",
    );

    const invalidGet = (await db.query("select public.get_student_switch_requests('bad-hash') as r")).rows[0].r;
    const expiredGet = (await db.query("select public.get_student_switch_requests($1) as r", [expiredHash])).rows[0].r;
    if (invalidGet !== null || expiredGet !== null) {
      throw new Error("invalid/expired get_student_switch_requests must return null");
    }

    const expiredSub = (
      await db.query("select public.submit_student_switch_request($1, $2, 'pack_animals') as r", [expiredHash, STUDENT_A])
    ).rows[0].r;
    if (expiredSub !== null) throw new Error("expired submit_student_switch_request must return null");

    await refuses(
      db,
      "select public.submit_student_switch_request($1, $2, 'pack_animals')",
      [hash, STUDENT_B],
      "student not on this class",
    );

    await refuses(
      db,
      "select public.submit_student_switch_request($1, $2, 'pack_animals')",
      [hash, STUDENT_A],
      "credits below target",
    );
  });

  // Teacher unlocks STUDENT_A credits to 10
  await asTeacher(db, TEACHER_A, async () => {
    await db.query("update public.students set switch_credits = 10 where id = $1", [STUDENT_A]);
  });

  await asAnonApp(db, async () => {
    await refuses(
      db,
      "select public.submit_student_switch_request($1, $2, 'pack_fashion')",
      [hash, STUDENT_A],
      "not in top five",
    );

    await refuses(
      db,
      "select public.submit_student_switch_request($1, $2, 'pack_space')",
      [hash, STUDENT_A],
      "already in destination pack",
    );

    const created = (
      await db.query("select public.submit_student_switch_request($1, $2, 'pack_animals') as r", [hash, STUDENT_A])
    ).rows[0].r;
    if (!created || created.status !== "pending" || created.toPackId !== "pack_animals") {
      throw new Error(`unexpected created switch request: ${JSON.stringify(created)}`);
    }

    // Second open request while pending is refused
    await refusesCode(
      db,
      "select public.submit_student_switch_request($1, $2, 'pack_animals')",
      [hash, STUDENT_A],
      "23505",
    );
  });

  // Teacher B cannot see or mutate Teacher A's switch requests
  await asTeacher(db, TEACHER_B, async () => {
    const n = (await db.query("select count(*)::int as n from public.student_group_switch_requests")).rows[0].n;
    if (n !== 0) throw new Error(`teacher B saw ${n} switch request rows`);
  });

  // Teacher A approves -> scheduled_for = 'next_session', group_memberships stays pack_space, second ask still refused
  await asTeacher(db, TEACHER_A, async () => {
    await db.query(
      `update public.student_group_switch_requests
          set status = 'approved', scheduled_for = 'next_session', decided_by_teacher_id = $2, decided_at = now()
        where student_id = $1 and status = 'pending'`,
      [STUDENT_A, TEACHER_A],
    );
    const packNow = (
      await db.query("select pack_id from public.group_memberships where student_id = $1", [STUDENT_A])
    ).rows[0].pack_id;
    if (packNow !== "pack_space") {
      throw new Error(`approve must not move student immediately, got ${packNow}`);
    }
  });

  await asAnonApp(db, async () => {
    await refusesCode(
      db,
      "select public.submit_student_switch_request($1, $2, 'pack_animals')",
      [hash, STUDENT_A],
      "23505",
    );
  });

  // Mark applied and test deny -> immediate re-request allowed
  await asTeacher(db, TEACHER_A, async () => {
    await db.query(
      `update public.student_group_switch_requests set status = 'applied', scheduled_for = null, applied_at = now()
        where student_id = $1 and status = 'approved'`,
      [STUDENT_A],
    );
  });

  await asAnonApp(db, async () => {
    await db.query("select public.submit_student_switch_request($1, $2, 'pack_animals')", [hash, STUDENT_A]);
  });

  await asTeacher(db, TEACHER_A, async () => {
    await db.query(
      `update public.student_group_switch_requests set status = 'denied', scheduled_for = null, decided_by_teacher_id = $2, decided_at = now()
        where student_id = $1 and status = 'pending'`,
      [STUDENT_A, TEACHER_A],
    );
  });

  await asAnonApp(db, async () => {
    const afterDenyReq = (
      await db.query("select public.submit_student_switch_request($1, $2, 'pack_animals') as r", [hash, STUDENT_A])
    ).rows[0].r;
    if (afterDenyReq?.status !== "pending") {
      throw new Error(`expected re-request after deny to succeed, got ${JSON.stringify(afterDenyReq)}`);
    }
  });
});

await check("teacher_force enforces null destination until boundary pick, blocks overlap, and submit_forced_switch_pick moves student", async () => {
  const hash = (await db.query("select encode(digest('tok-live', 'sha256'), 'hex') as h")).rows[0].h;

  await asTeacher(db, TEACHER_A, async () => {
    // Clear STUDENT_A open pending request from previous test
    await db.query("update public.student_group_switch_requests set status = 'denied', decided_at = now() where student_id = $1 and status = 'pending'", [STUDENT_A]);

    // Invalid force with non-null to_pack_id while scheduled is rejected
    await refuses(
      db,
      `insert into public.student_group_switch_requests (student_id, class_id, kind, from_pack_id, to_pack_id, status, scheduled_for)
       values ($1, $2, 'teacher_force', 'pack_space', 'pack_animals', 'scheduled', 'next_boundary')`,
      [STUDENT_A, CLASS_A],
      "student_group_switch_requests_dest_check",
    );

    await db.query(
      `insert into public.student_group_switch_requests (student_id, class_id, kind, from_pack_id, to_pack_id, status, scheduled_for, decided_by_teacher_id, decided_at)
       values ($1, $2, 'teacher_force', 'pack_space', null, 'scheduled', 'next_boundary', $3, now())`,
      [STUDENT_A, CLASS_A, TEACHER_A],
    );

    // Second open force/request is blocked
    await refusesCode(
      db,
      `insert into public.student_group_switch_requests (student_id, class_id, kind, from_pack_id, to_pack_id, status, scheduled_for)
       values ($1, $2, 'teacher_force', 'pack_space', null, 'scheduled', 'next_boundary')`,
      [STUDENT_A, CLASS_A],
      "23505",
    );
  });

  // Before boundary: submit_forced_switch_pick is rejected
  await asAnonApp(db, async () => {
    await refuses(
      db,
      "select public.submit_forced_switch_pick($1, $2, 'pack_music')",
      [hash, STUDENT_A],
      "no force awaiting pick",
    );
  });

  // Boundary advances scheduled -> awaiting_pick (pack still pack_space)
  await asTeacher(db, TEACHER_A, async () => {
    await db.query(
      `update public.student_group_switch_requests set status = 'awaiting_pick'
        where student_id = $1 and kind = 'teacher_force' and status = 'scheduled'`,
      [STUDENT_A],
    );
  });

  await asAnonApp(db, async () => {
    await refuses(
      db,
      "select public.submit_forced_switch_pick($1, $2, 'pack_music')",
      [hash, STUDENT_B],
      "student not on this class",
    );
    await refuses(
      db,
      "select public.submit_forced_switch_pick($1, $2, 'pack_space')",
      [hash, STUDENT_A],
      "already in destination pack",
    );
    await refuses(
      db,
      "select public.submit_forced_switch_pick($1, $2, 'pack_fashion')",
      [hash, STUDENT_A],
      "not in top five",
    );

    const picked = (
      await db.query("select public.submit_forced_switch_pick($1, $2, 'pack_music') as r", [hash, STUDENT_A])
    ).rows[0].r;
    if (!picked || picked.status !== "applied" || picked.toPackId !== "pack_music" || !picked.appliedAt) {
      throw new Error(`unexpected submit_forced_switch_pick result: ${JSON.stringify(picked)}`);
    }
  });

  // Membership moved to pack_music and credits carried over (still 10)
  await asTeacher(db, TEACHER_A, async () => {
    const row = (
      await db.query(
        `select m.pack_id, s.switch_credits
           from public.group_memberships m
           join public.students s on s.id = m.student_id
          where m.student_id = $1`,
        [STUDENT_A],
      )
    ).rows[0];
    if (row?.pack_id !== "pack_music" || row?.switch_credits !== 10) {
      throw new Error(`unexpected post-pick state: ${JSON.stringify(row)}`);
    }
  });
});

// ---------------------------------------------------------------------------
console.log("\n6. Postgres / Neon Security Advisor Equivalents & Demo Seed\n");
// ---------------------------------------------------------------------------

const RPC_ALLOWLIST = new Set([
  "open_student_path",
  "open_student_path_roster",
  "save_student_path_progress",
  "save_student_path_session",
  "get_student_collectibles",
  "get_student_switch_requests",
  "submit_student_switch_request",
  "submit_forced_switch_pick",
  "get_student_builder_directives",
]);

await check("no unlisted security definer function is executable by weavr_app", async () => {
  const rows = await db.query(`
    select p.proname
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prosecdef
      and has_function_privilege('weavr_app', p.oid, 'execute')
    order by p.proname
  `);
  const offenders = rows.rows.filter((r) => !RPC_ALLOWLIST.has(r.proname));
  if (offenders.length > 0) {
    throw new Error(`unlisted security definer RPCs: ${offenders.map((o) => o.proname).join(", ")}`);
  }
});

await check("every function in public pins its search_path", async () => {
  const rows = await db.query(`
    select p.proname
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prokind = 'f'
      and not exists (
        select 1 from unnest(coalesce(p.proconfig, '{}')) c
        where c like 'search_path=%'
      )
    order by p.proname
  `);
  if (rows.rows.length > 0) {
    throw new Error(`mutable search_path: ${rows.rows.map((r) => r.proname).join(", ")}`);
  }
});

await check("every RLS-enabled table with an UPDATE policy also has a SELECT policy", async () => {
  const rows = await db.query(`
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity
      and exists (select 1 from pg_policy p where p.polrelid = c.oid and p.polcmd in ('w', '*'))
      and not exists (select 1 from pg_policy p where p.polrelid = c.oid and p.polcmd in ('r', '*'))
    order by c.relname
  `);
  if (rows.rows.length > 0) {
    throw new Error(`UPDATE without SELECT policy: ${rows.rows.map((r) => r.relname).join(", ")}`);
  }
});

await check("no view in public bypasses RLS", async () => {
  const rows = await db.query(`
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'v'
      and coalesce(
        (select option_value from pg_options_to_table(c.reloptions) where option_name = 'security_invoker'),
        'false'
      ) <> 'true'
    order by c.relname
  `);
  if (rows.rows.length > 0) {
    throw new Error(`views without security_invoker: ${rows.rows.map((r) => r.relname).join(", ")}`);
  }
});

await check("demo_profile constraint and is_demo safe purge preserve non-demo students", async () => {
  await asTeacher(db, TEACHER_A, async () => {
    await refuses(
      db,
      "update public.classes set demo_profile = 'invalid_mode' where id = $1",
      [CLASS_A],
      "violates check constraint",
    );
    await db.query(
      "update public.classes set demo_profile = 'interactive_onboarding' where id = $1",
      [CLASS_A],
    );
    const demoStu = (
      await db.query(
        "insert into public.students (class_id, first_name, sort_key, is_demo) values ($1, 'Nebula', 99, true) returning id, is_demo",
        [CLASS_A],
      )
    ).rows[0];
    if (!demoStu.is_demo) throw new Error("expected is_demo=true on demo student");
    await db.query("delete from public.students where class_id = $1 and is_demo = true", [CLASS_A]);
    const remaining = (
      await db.query("select id, is_demo from public.students where class_id = $1", [CLASS_A])
    ).rows;
    if (remaining.length !== 1 || remaining[0].id !== STUDENT_A || remaining[0].is_demo !== false) {
      throw new Error(`safe purge corrupted real student: ${JSON.stringify(remaining)}`);
    }
  });
});

await check("save_student_path_session propagates is_demo and appends allowlisted student.block_submitted events", async () => {
  const hash = (await db.query("select encode(digest('tok-live', 'sha256'), 'hex') as h")).rows[0].h;

  // Real (non-demo) student STUDENT_A already saved 2 events in section 4
  const realBlockEvents = (
    await db.query(
      "select block_id, is_demo from public.block_events where student_id = $1 order by block_id",
      [STUDENT_A],
    )
  ).rows;
  if (realBlockEvents.length < 2 || realBlockEvents.some((r) => r.is_demo !== false)) {
    throw new Error(`expected is_demo=false on real student block_events: ${JSON.stringify(realBlockEvents)}`);
  }

  const realLedger = (
    await db.query(
      "select name, payload, is_demo from public.events where name = 'student.block_submitted' and payload->>'studentId' = $1",
      [STUDENT_A],
    )
  ).rows;
  if (realLedger.length !== 2 || realLedger.some((r) => r.is_demo !== false)) {
    throw new Error(`expected 2 real student.block_submitted events, got ${JSON.stringify(realLedger)}`);
  }
  const allowedKeys = ["attempts", "blockId", "durationSec", "studentId"];
  for (const row of realLedger) {
    const keys = Object.keys(row.payload).sort();
    if (JSON.stringify(keys) !== JSON.stringify(allowedKeys)) {
      throw new Error(`unexpected student.block_submitted keys: ${JSON.stringify(keys)}`);
    }
  }

  // Demo student session propagates is_demo = true to sessions, block_events, and public.events
  const DEMO_STU = "dddddddd-dddd-4ddd-8ddd-ddddddddde01";
  await asTeacher(db, TEACHER_A, async () => {
    await db.query(
      "insert into public.students (id, class_id, first_name, sort_key, is_demo) values ($1, $2, 'Comet', 50, true)",
      [DEMO_STU, CLASS_A],
    );
  });

  await asAnonApp(db, async () => {
    await db.query("select public.save_student_path_session($1, $2, $3::jsonb)", [
      hash,
      DEMO_STU,
      JSON.stringify({
        completedBlockIds: ["science"],
        blockMs: { science: 45_000 },
        blockEvents: [
          { blockId: "science", subject: "science", attempts: 4, durationSec: 45, errorLog: ["wrong guess"] },
        ],
      }),
    ]);
  });

  const demoBe = (
    await db.query(
      "select status, attempts, is_demo from public.block_events where student_id = $1",
      [DEMO_STU],
    )
  ).rows;
  if (demoBe.length !== 1 || demoBe[0].is_demo !== true || demoBe[0].status !== "struggling" || demoBe[0].attempts !== 4) {
    throw new Error(`unexpected demo block_events row: ${JSON.stringify(demoBe)}`);
  }

  const demoSess = (
    await db.query("select is_demo from public.student_path_sessions where student_id = $1", [DEMO_STU])
  ).rows;
  if (demoSess.length !== 1 || demoSess[0].is_demo !== true) {
    throw new Error(`expected is_demo=true on demo student_path_sessions: ${JSON.stringify(demoSess)}`);
  }

  const demoLedger = (
    await db.query(
      "select payload, is_demo from public.events where name = 'student.block_submitted' and payload->>'studentId' = $1",
      [DEMO_STU],
    )
  ).rows;
  if (demoLedger.length !== 1 || demoLedger[0].is_demo !== true) {
    throw new Error(`expected is_demo=true student.block_submitted event: ${JSON.stringify(demoLedger)}`);
  }
  const demoKeys = Object.keys(demoLedger[0].payload).sort();
  if (JSON.stringify(demoKeys) !== JSON.stringify(allowedKeys)) {
    throw new Error(`unexpected demo student.block_submitted keys: ${JSON.stringify(demoKeys)}`);
  }

  // Cleanup demo test student so subsequent assertions see clean state
  await db.query("delete from public.students where id = $1", [DEMO_STU]);
});

await check("student_wheel_scores enforces teacher-only RLS, 1-5 checks, at-least-one check, and set_by_teacher_id", async () => {
  await asTeacher(db, TEACHER_A, async () => {
    await refuses(
      db,
      "insert into public.student_wheel_scores (student_id, focus) values ($1, 6)",
      [STUDENT_A],
      "violates check constraint",
    );
    await refuses(
      db,
      "insert into public.student_wheel_scores (student_id) values ($1)",
      [STUDENT_A],
      "student_wheel_scores_at_least_one",
    );
    await refuses(
      db,
      "insert into public.student_wheel_scores (student_id, focus, set_by_teacher_id) values ($1, 4, $2)",
      [STUDENT_A, TEACHER_B],
      "row-level security",
    );

    await db.query(
      "insert into public.student_wheel_scores (student_id, emotional_reg, focus) values ($1, 4, 3)",
      [STUDENT_A],
    );
    const read = (
      await db.query(
        "select emotional_reg, focus, engagement, version from public.student_wheel_scores where student_id = $1",
        [STUDENT_A],
      )
    ).rows[0];
    if (!read || read.emotional_reg !== 4 || read.focus !== 3 || read.engagement !== null || read.version !== 1) {
      throw new Error(`unexpected student_wheel_scores row: ${JSON.stringify(read)}`);
    }

    await db.query(
      "update public.student_wheel_scores set focus = 5, version = version + 1 where student_id = $1",
      [STUDENT_A],
    );
    const updated = (
      await db.query(
        "select focus, version from public.student_wheel_scores where student_id = $1",
        [STUDENT_A],
      )
    ).rows[0];
    if (updated?.focus !== 5 || updated?.version !== 2) {
      throw new Error(`unexpected updated student_wheel_scores row: ${JSON.stringify(updated)}`);
    }
  });

  await asTeacher(db, TEACHER_B, async () => {
    const n = (
      await db.query("select count(*)::int as n from public.student_wheel_scores where student_id = $1", [STUDENT_A])
    ).rows[0].n;
    if (n !== 0) throw new Error(`teacher B saw ${n} student_wheel_scores row(s)`);
    await refuses(
      db,
      "insert into public.student_wheel_scores (student_id, focus) values ($1, 3)",
      [STUDENT_A],
      "row-level security",
    );
    const upd = await db.query(
      "update public.student_wheel_scores set focus = 1 where student_id = $1",
      [STUDENT_A],
    );
    if ((upd.affectedRows ?? 0) !== 0) {
      throw new Error(`teacher B updated ${upd.affectedRows} student_wheel_scores row(s)`);
    }
  });

  await asAnonApp(db, async () => {
    const n = (await db.query("select count(*)::int as n from public.student_wheel_scores")).rows[0].n;
    if (n !== 0) throw new Error(`unset session saw ${n} student_wheel_scores row(s)`);
    await refuses(
      db,
      "insert into public.student_wheel_scores (student_id, focus, set_by_teacher_id) values ($1, 3, $2)",
      [STUDENT_A, TEACHER_A],
      "row-level security",
    );
  });
});

await check("builder_directives enforces RLS, max-2 active overlap, and student capability RPC safety", async () => {
  const DIR_1 = "11111111-aaaa-4aaa-8aaa-111111111101";
  const DIR_2 = "11111111-aaaa-4aaa-8aaa-111111111102";
  const DIR_3 = "11111111-aaaa-4aaa-8aaa-111111111103";
  const DIR_SCHED = "11111111-aaaa-4aaa-8aaa-111111111104";
  const SCAN_ID = "11111111-bbbb-4bbb-8bbb-111111111101";
  const TOKEN_HASH = "d".repeat(64);
  const TOKEN_ID = "11111111-cccc-4ccc-8ccc-111111111101";

  await db.query(
    `insert into public.pii_scans (id, teacher_id, verdict, rule_id, scanned_text_sha256, scanner_version)
     values ($1, $2, 'pass', null, $3, 'pii.v1')
     on conflict (id) do nothing`,
    [SCAN_ID, TEACHER_A, SHA_PASS],
  );

  await db.query(
    `insert into public.student_path_tokens (id, token_hash, calendar_block_id, variation_id, payload, expires_at)
     values ($1, $2, $3, 'var_builder_test', '{}'::jsonb, now() + interval '7 days')
     on conflict (token_hash) do nothing`,
    [TOKEN_ID, TOKEN_HASH, LESSON_A],
  );

  await asTeacher(db, TEACHER_A, async () => {
    await db.query(
      `insert into public.builder_directives (
         id, class_id, teacher_id, preset_id, title, summary, start_date, end_date,
         status, priority, blend_intensity, modality_tilt, target_subjects, target_pack_ids, pii_scan_id
       ) values
         ($1, $3, $4, 'solar_eclipse', 'Total Solar Eclipse', 'Eclipse theme', current_date, current_date + 4,
          'active', 1, 'balanced', 'balanced', array['math','science'], array['pack_space','pack_animals'], $5),
         ($2, $3, $4, 'black_history_month', 'Black History Month', 'BHM theme', current_date, current_date + 4,
          'active', 2, 'subtle', 'story_rich', array['ela'], array['pack_space','pack_music'], $5)`,
      [DIR_1, DIR_2, CLASS_A, TEACHER_A, SCAN_ID],
    );

    // 3rd overlapping active directive must fail
    await refuses(
      db,
      `insert into public.builder_directives (
         id, class_id, teacher_id, title, start_date, end_date,
         status, priority, blend_intensity, modality_tilt, target_subjects, target_pack_ids, pii_scan_id
       ) values (
         $1, $2, $3, 'Third Active Theme', current_date, current_date + 2,
         'active', 1, 'balanced', 'balanced', array['math'], array['pack_space'], $4
       )`,
      [DIR_3, CLASS_A, TEACHER_A, SCAN_ID],
      "max 2 active overlapping themes",
    );

    // Scheduled directive in the same date window is allowed
    await db.query(
      `insert into public.builder_directives (
         id, class_id, teacher_id, preset_id, title, start_date, end_date,
         status, priority, blend_intensity, modality_tilt, target_subjects, target_pack_ids, pii_scan_id
       ) values (
         $1, $2, $3, 'alabama_heritage', 'Alabama Heritage & Rocket City', current_date, current_date + 4,
         'scheduled', 1, 'balanced', 'hands_on', array['math','art'], array['pack_space'], $4
       )`,
      [DIR_SCHED, CLASS_A, TEACHER_A, SCAN_ID],
    );
  });

  // Teacher B isolation
  await asTeacher(db, TEACHER_B, async () => {
    const n = (
      await db.query("select count(*)::int as n from public.builder_directives where class_id = $1", [CLASS_A])
    ).rows[0].n;
    if (n !== 0) throw new Error(`teacher B saw ${n} builder_directives row(s)`);
    await refuses(
      db,
      `insert into public.builder_directives (
         id, class_id, teacher_id, title, start_date, end_date,
         status, target_subjects, target_pack_ids
       ) values ($1, $2, $3, 'Hijack', current_date, current_date, 'active', array['math'], array['pack_space'])`,
      [DIR_3, CLASS_A, TEACHER_B],
      "class_id must belong to teacher_id|row-level security",
    );
  });

  // Anon access: direct table denied/empty, capability RPC returns only active non-PII fields
  await asAnonApp(db, async () => {
    const directCount = (await db.query("select count(*)::int as n from public.builder_directives")).rows[0].n;
    if (directCount !== 0) throw new Error(`anon saw ${directCount} builder_directives row(s)`);

    const rpc = (
      await db.query("select public.get_student_builder_directives($1) as directives", [TOKEN_HASH])
    ).rows[0].directives;
    if (!Array.isArray(rpc) || rpc.length !== 2) {
      throw new Error(`expected 2 active directives from RPC, got ${JSON.stringify(rpc)}`);
    }
    for (const item of rpc) {
      if ("teacher_id" in item || "teacherId" in item || "class_id" in item || "classId" in item || "pii_scan_id" in item) {
        throw new Error(`RPC leaked internal column: ${JSON.stringify(Object.keys(item))}`);
      }
    }

    const badRpc = (
      await db.query("select public.get_student_builder_directives('not-a-hash') as directives")
    ).rows[0].directives;
    if (!Array.isArray(badRpc) || badRpc.length !== 0) {
      throw new Error(`invalid hash should return [], got ${JSON.stringify(badRpc)}`);
    }
  });

  // Clean up test directives
  await asTeacher(db, TEACHER_A, async () => {
    await db.query("delete from public.builder_directives where id = any($1::uuid[])", [[DIR_1, DIR_2, DIR_SCHED]]);
  });
});

await check("db/seed.sql applies cleanly and passes assert_no_student_pii_columns()", async () => {
  await db.exec(readFileSync(SEED_PATH, "utf8"));
  await db.query("select public.assert_no_student_pii_columns()");
});

console.log(`\nSummary: ${passed} passed, ${failures.length} failed\n`);
if (failures.length > 0) {
  process.exit(1);
}
