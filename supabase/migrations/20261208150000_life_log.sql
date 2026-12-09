-- The life log (spec 2026-12-08-life-log-design).
-- The log of a passport: damage, healings, inspections, repairs, replacements, tests, publications, milestones, corrections.
-- Only the passport owner writes; entries are never changed or deleted (only together with the passport).
-- The Index mark and handing a passport to its creator: an administrator (lt_admins) only, and only on their own passport.
-- Run in Supabase → SQL Editor after 20261203120000_genomes.sql. Running it again breaks nothing.
begin;

alter table public.lt_passports add column if not exists indexed boolean not null default false;

create table if not exists public.lt_log (
  id uuid primary key default gen_random_uuid(),
  passport uuid not null references public.lt_passports (id) on delete cascade,
  happened text not null,
  kind text not null,
  what text not null,
  measurement text not null default '',
  measured_by text not null default '',
  source text not null default '',
  corrects uuid references public.lt_log (id),
  author uuid references auth.users (id) on delete set null,
  author_name text not null,
  created timestamptz not null default now()
);
create index if not exists lt_log_passport on public.lt_log (passport, created);
create index if not exists lt_log_author on public.lt_log (author, created);

alter table public.lt_log enable row level security;
revoke all on table public.lt_log from anon, authenticated, public;
grant select on table public.lt_log to anon, authenticated;
drop policy if exists lt_read_log on public.lt_log;
create policy lt_read_log on public.lt_log for select to anon, authenticated
  using (exists (select 1 from public.lt_passports p where p.id = passport));

-- A new log entry. Errors: signIn, missing, forbidden, invalid, sourceRequired, rate.
create or replace function public.lt_log_add(passport_id uuid, entry jsonb) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  day constant text := '\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?';
  is_indexed boolean;
  e_happened text := btrim(coalesce(entry->>'happened', ''));
  e_kind text := coalesce(entry->>'kind', '');
  e_what text := btrim(coalesce(entry->>'what', ''));
  e_measurement text := btrim(coalesce(entry->>'measurement', ''));
  e_measured_by text := btrim(coalesce(entry->>'measured_by', ''));
  e_source text := btrim(coalesce(entry->>'source', ''));
  e_corrects text := nullif(btrim(coalesce(entry->>'corrects', '')), '');
  entry_id uuid;
begin
  if auth.uid() is null then raise exception 'signIn'; end if;
  if jsonb_typeof(entry) is distinct from 'object' then raise exception 'invalid'; end if;
  if not exists (select 1 from public.lt_passports where id = passport_id) then raise exception 'missing'; end if;
  if not exists (select 1 from public.lt_passports where id = passport_id and owner = auth.uid()) then raise exception 'forbidden'; end if;
  select indexed into is_indexed from public.lt_passports where id = passport_id;
  if e_happened !~ ('^(\.\./' || day || '|' || day || '(/' || day || ')?)$')
    or e_kind not in ('damage', 'healing', 'inspection', 'repair', 'replacement', 'test', 'publication', 'milestone', 'correction')
    or length(e_what) not between 1 and 2000 or length(e_measurement) > 1000 or length(e_measured_by) > 200
    or length(e_source) > 2000 or (e_source <> '' and e_source !~* '^https?://[^[:space:]]+$')
    or (e_kind = 'correction') <> (e_corrects is not null)
    or (e_corrects is not null and e_corrects !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$') then
    raise exception 'invalid';
  end if;
  if e_corrects is not null and not exists (
    select 1 from public.lt_log where id = e_corrects::uuid and passport = passport_id) then
    raise exception 'invalid';
  end if;
  if is_indexed and e_source = '' then raise exception 'sourceRequired'; end if;
  if (select count(*) from public.lt_log where author = auth.uid() and created > now() - interval '10 minutes') >= 30 then
    raise exception 'rate';
  end if;
  insert into public.lt_log (passport, happened, kind, what, measurement, measured_by, source, corrects, author, author_name)
  values (passport_id, e_happened, e_kind, e_what, e_measurement, e_measured_by, e_source, e_corrects::uuid, auth.uid(),
    left(coalesce(nullif(auth.jwt()->'user_metadata'->>'name', ''), auth.jwt()->>'email', 'Living Things'), 120))
  returning id into entry_id;
  return entry_id;
end;
$$;

-- The Index mark: collected from open publications, not checked by the authors.
create or replace function public.lt_index_set(passport_id uuid, mark boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'signIn'; end if;
  if not public.lt_is_admin()
    or not exists (select 1 from public.lt_passports where id = passport_id and owner = auth.uid()) then
    raise exception 'forbidden';
  end if;
  update public.lt_passports set indexed = coalesce(mark, false) where id = passport_id;
end;
$$;

-- Handing a passport to its creator by the email of their portal account. The Index mark is removed.
create or replace function public.lt_passport_transfer(passport_id uuid, target_email text) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  receiver uuid;
begin
  if auth.uid() is null then raise exception 'signIn'; end if;
  if not public.lt_is_admin()
    or not exists (select 1 from public.lt_passports where id = passport_id and owner = auth.uid()) then
    raise exception 'forbidden';
  end if;
  -- Only a confirmed mailbox: anyone can sign up with the author's address without proving it is theirs.
  select id into receiver from auth.users
  where lower(email) = lower(btrim(coalesce(target_email, ''))) and email_confirmed_at is not null limit 1;
  if receiver is null then raise exception 'transferNoAccount'; end if;
  update public.lt_passports set owner = receiver, indexed = false where id = passport_id;
end;
$$;

revoke execute on function public.lt_log_add(uuid, jsonb), public.lt_index_set(uuid, boolean),
  public.lt_passport_transfer(uuid, text) from public, anon;
grant execute on function public.lt_log_add(uuid, jsonb), public.lt_index_set(uuid, boolean),
  public.lt_passport_transfer(uuid, text), public.lt_is_admin() to authenticated;

commit;
