-- WVR-252: Credit-gated Top-5 switch requests & teacher-forced switch with boundary pick.
-- Monotonic after 011_student_top_interests.sql.

-- 1. Fixture switch_credits column on public.students (OQ-1 / OQ-9 remain open)
alter table public.students
  add column if not exists switch_credits integer not null default 4
    check (switch_credits >= 0);

comment on column public.students.switch_credits is
  'Fixture switch credit count (OQ-1 / OQ-9; replace once C51 credit engine lands).';

-- 2. Extend student_group_switch_requests for teacher_force + awaiting_pick + nullable to_pack_id
alter table public.student_group_switch_requests
  add column if not exists kind text not null default 'student_request';

alter table public.student_group_switch_requests
  alter column to_pack_id drop not null;

do $$
declare
  v_con text;
begin
  for v_con in
    select conname
      from pg_constraint
     where conrelid = 'public.student_group_switch_requests'::regclass
       and contype = 'c'
       and (
         pg_get_constraintdef(oid) ilike '%status%'
         or pg_get_constraintdef(oid) ilike '%from_pack_id%'
       )
  loop
    execute format(
      'alter table public.student_group_switch_requests drop constraint %I',
      v_con
    );
  end loop;
end $$;

alter table public.student_group_switch_requests
  add constraint student_group_switch_requests_kind_check
    check (kind in ('student_request', 'teacher_force'));

alter table public.student_group_switch_requests
  add constraint student_group_switch_requests_status_check
    check (status in ('pending', 'approved', 'scheduled', 'awaiting_pick', 'denied', 'applied'));

alter table public.student_group_switch_requests
  add constraint student_group_switch_requests_dest_check
    check (
      (
        kind = 'student_request'
        and to_pack_id is not null
        and from_pack_id <> to_pack_id
        and status in ('pending', 'approved', 'denied', 'applied')
      )
      or
      (
        kind = 'teacher_force'
        and (
          (status in ('scheduled', 'awaiting_pick') and to_pack_id is null)
          or
          (status = 'applied' and to_pack_id is not null and from_pack_id <> to_pack_id)
        )
      )
    );

drop index if exists public.switch_requests_one_open_per_student;

create unique index switch_requests_one_open_per_student
  on public.student_group_switch_requests (student_id)
  where status in ('pending', 'approved', 'scheduled', 'awaiting_pick');

-- 3. Update get_student_collectibles to include fixture credits
create or replace function public.get_student_collectibles(
  p_token_hash text,
  p_student_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class_id uuid;
  v_pack_id text;
  v_top_interests text[];
  v_credits integer;
  v_items jsonb;
  v_all jsonb;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    return null;
  end if;

  select b.class_id into v_class_id
    from public.student_path_tokens t
    join public.calendar_blocks b on b.id = t.calendar_block_id
   where t.token_hash = p_token_hash
     and t.expires_at > now();

  if v_class_id is null then
    return null;
  end if;

  if p_student_id is not null then
    select coalesce(m.pack_id, 'pack_space'), s.top_interest_pack_ids, s.switch_credits
      into v_pack_id, v_top_interests, v_credits
      from public.students s
      left join public.group_memberships m on m.student_id = s.id
     where s.id = p_student_id
       and s.class_id = v_class_id;

    if not found then
      return null;
    end if;

    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'itemId', sc.item_id,
          'variant', sc.variant,
          'slot', sc.slot,
          'equipped', sc.equipped,
          'milestoneId', sc.milestone_id,
          'recallNote', sc.recall_note,
          'unlockedAt', sc.unlocked_at
        )
        order by sc.unlocked_at asc
      ),
      '[]'::jsonb
    )
      into v_items
      from public.student_collectibles sc
     where sc.student_id = p_student_id;

    return jsonb_build_object(
      'packId', v_pack_id,
      'topInterests', to_jsonb(v_top_interests),
      'credits', v_credits,
      'items', coalesce(v_items, '[]'::jsonb)
    );
  end if;

  select coalesce(
    jsonb_object_agg(
      s.id::text,
      jsonb_build_object(
        'packId', coalesce(m.pack_id, 'pack_space'),
        'topInterests', to_jsonb(s.top_interest_pack_ids),
        'credits', s.switch_credits,
        'items', coalesce(items_sub.items_json, '[]'::jsonb)
      )
    ),
    '{}'::jsonb
  )
    into v_all
    from public.students s
    left join public.group_memberships m on m.student_id = s.id
    left join lateral (
      select jsonb_agg(
        jsonb_build_object(
          'itemId', sc.item_id,
          'variant', sc.variant,
          'slot', sc.slot,
          'equipped', sc.equipped,
          'milestoneId', sc.milestone_id,
          'recallNote', sc.recall_note,
          'unlockedAt', sc.unlocked_at
        )
        order by sc.unlocked_at asc
      ) as items_json
      from public.student_collectibles sc
      where sc.student_id = s.id
    ) items_sub on true
   where s.class_id = v_class_id;

  return coalesce(v_all, '{}'::jsonb);
end;
$$;

-- 4. Update get_student_switch_requests to include kind, appliedAt, and force statuses
create or replace function public.get_student_switch_requests(p_token_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class_id uuid;
  v_all jsonb;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    return null;
  end if;

  select b.class_id into v_class_id
    from public.student_path_tokens t
    join public.calendar_blocks b on b.id = t.calendar_block_id
   where t.token_hash = p_token_hash
     and t.expires_at > now();

  if v_class_id is null then
    return null;
  end if;

  select coalesce(
    jsonb_object_agg(
      s.id::text,
      jsonb_build_object(
        'active', active_row.req_json,
        'lastDenied',
          case
            when active_row.req_json is null then denied_row.req_json
            else null
          end
      )
    ),
    '{}'::jsonb
  )
    into v_all
    from public.students s
    left join public.group_memberships m on m.student_id = s.id
    left join lateral (
      select jsonb_build_object(
        'id', r.id,
        'studentId', r.student_id,
        'kind', r.kind,
        'fromPackId', r.from_pack_id,
        'toPackId', r.to_pack_id,
        'status', r.status,
        'scheduledFor', r.scheduled_for,
        'decidedAt', r.decided_at,
        'appliedAt', r.applied_at,
        'createdAt', r.created_at
      ) as req_json
      from public.student_group_switch_requests r
      where r.student_id = s.id
        and r.status in ('pending', 'approved', 'scheduled', 'awaiting_pick')
      order by r.created_at desc
      limit 1
    ) active_row on true
    left join lateral (
      select jsonb_build_object(
        'id', r.id,
        'studentId', r.student_id,
        'kind', r.kind,
        'fromPackId', r.from_pack_id,
        'toPackId', r.to_pack_id,
        'status', r.status,
        'scheduledFor', r.scheduled_for,
        'decidedAt', r.decided_at,
        'appliedAt', r.applied_at,
        'createdAt', r.created_at
      ) as req_json
      from public.student_group_switch_requests r
      where r.student_id = s.id
        and r.status = 'denied'
        and r.from_pack_id = coalesce(m.pack_id, 'pack_space')
      order by r.created_at desc
      limit 1
    ) denied_row on true
   where s.class_id = v_class_id;

  return coalesce(v_all, '{}'::jsonb);
end;
$$;

-- 5. Update submit_student_switch_request to enforce fixture credit target (>= 10)
create or replace function public.submit_student_switch_request(
  p_token_hash text,
  p_student_id uuid,
  p_to_pack_id text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class_id uuid;
  v_from_pack_id text;
  v_is_demo boolean;
  v_top_interests text[];
  v_credits integer;
  v_row public.student_group_switch_requests;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    return null;
  end if;

  select b.class_id into v_class_id
    from public.student_path_tokens t
    join public.calendar_blocks b on b.id = t.calendar_block_id
   where t.token_hash = p_token_hash
     and t.expires_at > now();

  if v_class_id is null then
    return null;
  end if;

  select coalesce(m.pack_id, 'pack_space'), s.is_demo, s.top_interest_pack_ids, s.switch_credits
    into v_from_pack_id, v_is_demo, v_top_interests, v_credits
    from public.students s
    left join public.group_memberships m on m.student_id = s.id
   where s.id = p_student_id
     and s.class_id = v_class_id;

  if not found then
    raise exception 'student not on this class' using errcode = 'check_violation';
  end if;

  if coalesce(v_credits, 0) < 10 then
    raise exception 'credits below target' using errcode = 'check_violation';
  end if;

  if p_to_pack_id = v_from_pack_id then
    raise exception 'already in destination pack' using errcode = 'check_violation';
  end if;

  if not (p_to_pack_id = any(v_top_interests)) then
    raise exception 'destination pack is not in top five interests' using errcode = 'check_violation';
  end if;

  insert into public.student_group_switch_requests (
    student_id, class_id, kind, from_pack_id, to_pack_id, status, is_demo
  ) values (
    p_student_id, v_class_id, 'student_request', v_from_pack_id, p_to_pack_id, 'pending', coalesce(v_is_demo, false)
  )
  returning * into v_row;

  return jsonb_build_object(
    'id', v_row.id,
    'studentId', v_row.student_id,
    'kind', v_row.kind,
    'fromPackId', v_row.from_pack_id,
    'toPackId', v_row.to_pack_id,
    'status', v_row.status,
    'scheduledFor', v_row.scheduled_for,
    'decidedAt', v_row.decided_at,
    'appliedAt', v_row.applied_at,
    'createdAt', v_row.created_at
  );
end;
$$;

-- 6. New capability RPC: student picks destination at forced-switch boundary
create or replace function public.submit_forced_switch_pick(
  p_token_hash text,
  p_student_id uuid,
  p_to_pack_id text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class_id uuid;
  v_teacher_id uuid;
  v_from_pack_id text;
  v_top_interests text[];
  v_row public.student_group_switch_requests;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    return null;
  end if;

  select b.class_id, c.teacher_id
    into v_class_id, v_teacher_id
    from public.student_path_tokens t
    join public.calendar_blocks b on b.id = t.calendar_block_id
    join public.classes c on c.id = b.class_id
   where t.token_hash = p_token_hash
     and t.expires_at > now();

  if v_class_id is null then
    return null;
  end if;

  select coalesce(m.pack_id, 'pack_space'), s.top_interest_pack_ids
    into v_from_pack_id, v_top_interests
    from public.students s
    left join public.group_memberships m on m.student_id = s.id
   where s.id = p_student_id
     and s.class_id = v_class_id;

  if not found then
    raise exception 'student not on this class' using errcode = 'check_violation';
  end if;

  select *
    into v_row
    from public.student_group_switch_requests r
   where r.student_id = p_student_id
     and r.class_id = v_class_id
     and r.kind = 'teacher_force'
     and r.status = 'awaiting_pick'
   for update;

  if not found then
    raise exception 'no force awaiting pick' using errcode = 'check_violation';
  end if;

  if p_to_pack_id = v_from_pack_id then
    raise exception 'already in destination pack' using errcode = 'check_violation';
  end if;

  if not (p_to_pack_id = any(v_top_interests)) then
    raise exception 'destination pack is not in top five interests' using errcode = 'check_violation';
  end if;

  insert into public.group_memberships (student_id, class_id, pack_id, version, updated_at)
  values (p_student_id, v_class_id, p_to_pack_id, 1, now())
  on conflict (student_id) do update
    set pack_id = excluded.pack_id,
        version = public.group_memberships.version + 1,
        updated_at = now();

  insert into public.group_membership_events (
    class_id, student_id, from_pack_id, to_pack_id, actor, actor_id
  ) values (
    v_class_id, p_student_id, v_from_pack_id, p_to_pack_id, 'teacher',
    coalesce(v_row.decided_by_teacher_id, v_teacher_id)
  );

  update public.student_group_switch_requests
     set to_pack_id = p_to_pack_id,
         status = 'applied',
         scheduled_for = null,
         applied_at = now()
   where id = v_row.id
   returning * into v_row;

  return jsonb_build_object(
    'id', v_row.id,
    'studentId', v_row.student_id,
    'kind', v_row.kind,
    'fromPackId', v_row.from_pack_id,
    'toPackId', v_row.to_pack_id,
    'status', v_row.status,
    'scheduledFor', v_row.scheduled_for,
    'decidedAt', v_row.decided_at,
    'appliedAt', v_row.applied_at,
    'createdAt', v_row.created_at
  );
end;
$$;

grant execute on function public.get_student_collectibles(text, uuid) to public;
grant execute on function public.get_student_switch_requests(text) to public;
grant execute on function public.submit_student_switch_request(text, uuid, text) to public;
grant execute on function public.submit_forced_switch_pick(text, uuid, text) to public;
