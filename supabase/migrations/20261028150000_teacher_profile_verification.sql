create table if not exists public.teacher_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  current_school text check (current_school is null or char_length(current_school) <= 200),
  is_verified boolean not null default false,
  verified_at timestamptz,
  verified_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint teacher_profiles_verification_metadata_check check (
    (is_verified and verified_at is not null)
    or (not is_verified and verified_at is null and verified_by is null)
  )
);

alter table public.teacher_profiles enable row level security;

revoke all on table public.teacher_profiles from anon, authenticated;
grant select (user_id, current_school, is_verified)
  on table public.teacher_profiles to anon, authenticated;
grant insert (user_id, current_school)
  on table public.teacher_profiles to authenticated;
grant update (current_school)
  on table public.teacher_profiles to authenticated;

drop policy if exists teacher_profiles_public_read on public.teacher_profiles;
create policy teacher_profiles_public_read
  on public.teacher_profiles
  for select
  to anon, authenticated
  using (true);

drop policy if exists teacher_profiles_insert_own on public.teacher_profiles;
create policy teacher_profiles_insert_own
  on public.teacher_profiles
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists teacher_profiles_update_own on public.teacher_profiles;
create policy teacher_profiles_update_own
  on public.teacher_profiles
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create or replace function public.set_teacher_verification(
  p_user_id uuid,
  p_is_verified boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') not in ('admin', 'super_admin') then
    raise exception 'Administrator role required'
      using errcode = '42501';
  end if;

  update public.teacher_profiles
  set is_verified = p_is_verified,
      verified_at = case when p_is_verified then now() else null end,
      verified_by = case when p_is_verified then auth.uid() else null end,
      updated_at = now()
  where user_id = p_user_id;

  if not found then
    raise exception 'Teacher profile not found'
      using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.set_teacher_verification(uuid, boolean) from public, anon;
grant execute on function public.set_teacher_verification(uuid, boolean) to authenticated;
