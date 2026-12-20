-- Builder Tab: teacher steering directives for seasonal/regional themes
-- and variable control over interest-group lesson block generation.

create table public.builder_directives (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  teacher_id uuid not null references public.teachers (id) on delete cascade,
  preset_id text check (preset_id is null or preset_id ~ '^[a-z0-9_]{2,50}$'),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  summary text not null default '' check (char_length(summary) <= 600),
  key_facts text[] not null default '{}'::text[],
  vocab text[] not null default '{}'::text[],
  accent_color text not null default '#f59e0b' check (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  start_date date not null,
  end_date date not null,
  check (end_date >= start_date),
  status text not null default 'active'
    check (status in ('active', 'scheduled', 'paused')),
  priority integer not null default 1 check (priority between 1 and 2),
  blend_intensity text not null default 'balanced'
    check (blend_intensity in ('subtle', 'balanced', 'spotlight')),
  modality_tilt text not null default 'balanced'
    check (modality_tilt in ('balanced', 'story_rich', 'hands_on', 'game_visual')),
  target_subjects text[] not null check (
    array_length(target_subjects, 1) >= 1
    and target_subjects <@ array['math', 'ela', 'science', 'social_studies', 'art']
  ),
  target_pack_ids text[] not null check (
    array_length(target_pack_ids, 1) >= 1
    and target_pack_ids <@ array[
      'pack_space',
      'pack_cooking',
      'pack_video_games',
      'pack_music',
      'pack_fashion',
      'pack_animals'
    ]
  ),
  pack_overrides jsonb not null default '{}'::jsonb,
  pii_scan_id uuid references public.pii_scans (id),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index builder_directives_class_status_dates_idx
  on public.builder_directives (class_id, status, start_date, end_date);

create index builder_directives_teacher_updated_idx
  on public.builder_directives (teacher_id, updated_at desc);

create trigger builder_directives_set_updated_at
  before update on public.builder_directives
  for each row execute function public.set_updated_at();

create or replace function public.enforce_builder_directive_guardrails()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_max_active constant integer := 2;
  v_verdict text;
  v_scan_teacher uuid;
  v_overlap_count integer;
begin
  if not exists (
    select 1 from public.classes c
    where c.id = new.class_id and c.teacher_id = new.teacher_id
  ) then
    raise exception 'builder_directives: class_id must belong to teacher_id'
      using errcode = 'check_violation';
  end if;

  if new.pii_scan_id is not null then
    select verdict, teacher_id
      into v_verdict, v_scan_teacher
    from public.pii_scans
    where id = new.pii_scan_id;

    if v_verdict is distinct from 'pass' or v_scan_teacher is distinct from new.teacher_id then
      raise exception 'builder_directives: pii_scan_id must be a passed scan owned by teacher'
        using errcode = 'check_violation';
    end if;
  end if;

  if new.status = 'active' then
    select count(*)::integer
      into v_overlap_count
    from public.builder_directives d
    where d.class_id = new.class_id
      and d.status = 'active'
      and d.id <> new.id
      and d.start_date <= new.end_date
      and d.end_date >= new.start_date;

    if v_overlap_count >= v_max_active then
      raise exception 'builder_directives: max % active overlapping themes per date window', v_max_active
        using errcode = 'check_violation';
    end if;
  end if;

  return new;
end;
$$;

create trigger builder_directives_enforce_guardrails
  before insert or update on public.builder_directives
  for each row execute function public.enforce_builder_directive_guardrails();

alter table public.builder_directives enable row level security;

create policy builder_directives_all_own on public.builder_directives
  for all to public
  using (teacher_id = (select public.current_teacher_id()))
  with check (teacher_id = (select public.current_teacher_id()));

create or replace function public.get_student_builder_directives(p_token_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_class_id uuid;
  v_block_start date;
  v_block_end date;
  v_result jsonb;
begin
  if p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' then
    return '[]'::jsonb;
  end if;

  select b.class_id, b.start_date, b.end_date
    into v_class_id, v_block_start, v_block_end
  from public.student_path_tokens t
  join public.calendar_blocks b on b.id = t.calendar_block_id
  where t.token_hash = p_token_hash
    and t.expires_at > now();

  if v_class_id is null then
    return '[]'::jsonb;
  end if;

  select coalesce(jsonb_agg(item order by item_priority asc, item_updated_at desc), '[]'::jsonb)
    into v_result
  from (
    select
      d.priority as item_priority,
      d.updated_at as item_updated_at,
      jsonb_build_object(
        'id', d.id,
        'presetId', d.preset_id,
        'title', d.title,
        'summary', d.summary,
        'keyFacts', d.key_facts,
        'vocab', d.vocab,
        'accentColor', d.accent_color,
        'startDate', d.start_date,
        'endDate', d.end_date,
        'status', d.status,
        'priority', d.priority,
        'blendIntensity', d.blend_intensity,
        'modalityTilt', d.modality_tilt,
        'targetSubjects', d.target_subjects,
        'targetPackIds', d.target_pack_ids,
        'packOverrides', d.pack_overrides
      ) as item
    from public.builder_directives d
    where d.class_id = v_class_id
      and d.status = 'active'
      and (
        (d.start_date <= current_date and d.end_date >= current_date)
        or (d.start_date <= v_block_end and d.end_date >= v_block_start)
      )
    order by d.priority asc, d.updated_at desc
    limit 2
  ) sub;

  return v_result;
end;
$$;

revoke all on function public.get_student_builder_directives(text) from public;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'weavr_app') then
    grant select, insert, update, delete on public.builder_directives to weavr_app;
    grant execute on function public.get_student_builder_directives(text) to weavr_app;
  end if;
end $$;
