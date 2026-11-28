-- WVR-231 follow-up: Per-student Top 5 interests (from 6 canonical context_packs).
-- Monotonic after 010_trophy_bag_and_switch_requests.sql.

-- 1. Validator function for 5 unique canonical context pack IDs
create or replace function public.is_valid_top_interests(p_packs text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select
    p_packs is not null
    and cardinality(p_packs) = 5
    and p_packs <@ array[
      'pack_space',
      'pack_animals',
      'pack_cooking',
      'pack_video_games',
      'pack_music',
      'pack_fashion'
    ]::text[]
    and (select count(distinct x) from unnest(p_packs) as x) = 5;
$$;

-- 2. Add top_interest_pack_ids column to public.students
alter table public.students
  add column if not exists top_interest_pack_ids text[] not null
    default array[
      'pack_space',
      'pack_animals',
      'pack_cooking',
      'pack_video_games',
      'pack_music'
    ]::text[]
    constraint students_top_interest_pack_ids_check
      check (public.is_valid_top_interests(top_interest_pack_ids));

comment on column public.students.top_interest_pack_ids is
  'Ordered Top 5 canonical context_pack IDs for this student.';

-- 3. Update get_student_collectibles to include topInterests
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
    select coalesce(m.pack_id, 'pack_space'), s.top_interest_pack_ids
      into v_pack_id, v_top_interests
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
      'items', coalesce(v_items, '[]'::jsonb)
    );
  end if;

  select coalesce(
    jsonb_object_agg(
      s.id::text,
      jsonb_build_object(
        'packId', coalesce(m.pack_id, 'pack_space'),
        'topInterests', to_jsonb(s.top_interest_pack_ids),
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

-- 4. Update submit_student_switch_request to validate against student Top 5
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

  select coalesce(m.pack_id, 'pack_space'), s.is_demo, s.top_interest_pack_ids
    into v_from_pack_id, v_is_demo, v_top_interests
    from public.students s
    left join public.group_memberships m on m.student_id = s.id
   where s.id = p_student_id
     and s.class_id = v_class_id;

  if not found then
    raise exception 'student not on this class' using errcode = 'check_violation';
  end if;

  if p_to_pack_id = v_from_pack_id then
    raise exception 'already in destination pack' using errcode = 'check_violation';
  end if;

  if not (p_to_pack_id = any(v_top_interests)) then
    raise exception 'destination pack is not in top five interests' using errcode = 'check_violation';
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

grant execute on function public.get_student_collectibles(text, uuid) to public;
grant execute on function public.submit_student_switch_request(text, uuid, text) to public;

-- 5. Drop obsolete ring-adjacency helper
drop function if exists public.is_adjacent_pack(text, text);
