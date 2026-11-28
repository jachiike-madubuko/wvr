-- WVR-231: 5-slot Trophy Bag with variants + Interest-Switch Approval Loop.
-- Monotonic after 009_student_wheel_scores.sql.

-- 1. Drop obsolete client equip/unlock RPC (OQ-4: display only in this pass)
drop function if exists public.save_student_collectible(text, uuid, text, text, text, text, text);

-- 2. Extend student_collectibles to 5 WVR-227 slots + color variants
alter table public.student_collectibles
  drop constraint if exists student_collectibles_slot_check;

alter table public.student_collectibles
  drop constraint if exists student_collectibles_student_id_item_id_key;

delete from public.student_collectibles
 where slot not in ('head', 'back', 'body', 'feet', 'hands');

alter table public.student_collectibles
  add column if not exists variant text not null default ''
    check (char_length(variant) <= 40);

alter table public.student_collectibles
  add constraint student_collectibles_slot_check
  check (slot in ('head', 'back', 'body', 'feet', 'hands'));

alter table public.student_collectibles
  add constraint student_collectibles_student_item_variant_key
  unique (student_id, item_id, variant);

comment on table public.student_collectibles is
  '5-slot Trophy Bag items per student (head, back, body, feet, hands) with color variants. At most one equipped per slot.';

-- Update get_student_collectibles to include variant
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
    select coalesce(m.pack_id, 'pack_space')
      into v_pack_id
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
      'items', coalesce(v_items, '[]'::jsonb)
    );
  end if;

  select coalesce(
    jsonb_object_agg(
      s.id::text,
      jsonb_build_object(
        'packId', coalesce(m.pack_id, 'pack_space'),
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

grant execute on function public.get_student_collectibles(text, uuid) to public;

-- 3. Interest-switch requests table & 6-pack ring adjacency
create table public.student_group_switch_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  class_id uuid not null references public.classes (id) on delete cascade,
  from_pack_id text not null references public.context_packs (id),
  to_pack_id text not null references public.context_packs (id),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'denied', 'applied')),
  scheduled_for text
    check (scheduled_for is null or scheduled_for in ('next_session', 'next_boundary')),
  decided_by_teacher_id uuid references public.teachers (id),
  decided_at timestamptz,
  applied_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (from_pack_id <> to_pack_id)
);

create index student_group_switch_requests_class_status_idx
  on public.student_group_switch_requests (class_id, status);

create index student_group_switch_requests_student_idx
  on public.student_group_switch_requests (student_id, created_at desc);

create unique index switch_requests_one_open_per_student
  on public.student_group_switch_requests (student_id)
  where status in ('pending', 'approved');

create trigger student_group_switch_requests_set_updated_at
  before update on public.student_group_switch_requests
  for each row execute function public.set_updated_at();

alter table public.student_group_switch_requests enable row level security;

create policy student_group_switch_requests_all_own on public.student_group_switch_requests
  for all to public
  using (
    exists (
      select 1
      from public.students s
      join public.classes c on c.id = s.class_id
      where s.id = student_group_switch_requests.student_id
        and s.class_id = student_group_switch_requests.class_id
        and c.teacher_id = (select public.current_teacher_id())
    )
  )
  with check (
    exists (
      select 1
      from public.students s
      join public.classes c on c.id = s.class_id
      where s.id = student_group_switch_requests.student_id
        and s.class_id = student_group_switch_requests.class_id
        and c.teacher_id = (select public.current_teacher_id())
    )
  );

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'weavr_app') then
    grant select, insert, update, delete on public.student_group_switch_requests to weavr_app;
  end if;
end $$;

comment on table public.student_group_switch_requests is
  'Student interest-switch requests with teacher 1-tap approval and delayed apply-at-boundary.';

create or replace function public.is_adjacent_pack(p_from text, p_to text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select (p_from, p_to) in (
    ('pack_space', 'pack_animals'),
    ('pack_animals', 'pack_space'),
    ('pack_animals', 'pack_cooking'),
    ('pack_cooking', 'pack_animals'),
    ('pack_cooking', 'pack_video_games'),
    ('pack_video_games', 'pack_cooking'),
    ('pack_video_games', 'pack_music'),
    ('pack_music', 'pack_video_games'),
    ('pack_music', 'pack_fashion'),
    ('pack_fashion', 'pack_music'),
    ('pack_fashion', 'pack_space'),
    ('pack_space', 'pack_fashion')
  );
$$;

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
        'fromPackId', r.from_pack_id,
        'toPackId', r.to_pack_id,
        'status', r.status,
        'scheduledFor', r.scheduled_for,
        'decidedAt', r.decided_at,
        'createdAt', r.created_at
      ) as req_json
      from public.student_group_switch_requests r
      where r.student_id = s.id
        and r.status in ('pending', 'approved')
      order by r.created_at desc
      limit 1
    ) active_row on true
    left join lateral (
      select jsonb_build_object(
        'id', r.id,
        'studentId', r.student_id,
        'fromPackId', r.from_pack_id,
        'toPackId', r.to_pack_id,
        'status', r.status,
        'scheduledFor', r.scheduled_for,
        'decidedAt', r.decided_at,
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

  select coalesce(m.pack_id, 'pack_space'), s.is_demo
    into v_from_pack_id, v_is_demo
    from public.students s
    left join public.group_memberships m on m.student_id = s.id
   where s.id = p_student_id
     and s.class_id = v_class_id;

  if not found then
    raise exception 'student not on this class' using errcode = 'check_violation';
  end if;

  if not public.is_adjacent_pack(v_from_pack_id, p_to_pack_id) then
    raise exception 'destination pack is not adjacent' using errcode = 'check_violation';
  end if;

  insert into public.student_group_switch_requests (
    student_id, class_id, from_pack_id, to_pack_id, status, is_demo
  ) values (
    p_student_id, v_class_id, v_from_pack_id, p_to_pack_id, 'pending', coalesce(v_is_demo, false)
  )
  returning * into v_row;

  return jsonb_build_object(
    'id', v_row.id,
    'studentId', v_row.student_id,
    'fromPackId', v_row.from_pack_id,
    'toPackId', v_row.to_pack_id,
    'status', v_row.status,
    'scheduledFor', v_row.scheduled_for,
    'decidedAt', v_row.decided_at,
    'createdAt', v_row.created_at
  );
end;
$$;

grant execute on function public.get_student_switch_requests(text) to public;
grant execute on function public.submit_student_switch_request(text, uuid, text) to public;
