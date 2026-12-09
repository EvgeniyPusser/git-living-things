-- The genome on the portal (spec 2026-12-03-genome-on-portal).
-- The genome of a passport, remarks on genes, acceptance by the owner. Before acceptance only the passport owner
-- and an administrator (lt_admins) can see it; after acceptance everyone can, if the owner turned "show to all" on.
-- The tables are closed (RLS with no policies, no grants): reading and writing go only through the lt_genome_* functions.
-- Run in Supabase → SQL Editor. Running it again breaks nothing.
begin;

create table if not exists public.lt_admins (
  email text primary key check (email = lower(email))
);

create table if not exists public.lt_genomes (
  passport uuid primary key references public.lt_passports (id) on delete cascade,
  state text not null default 'preparing' check (state in ('preparing', 'discussion', 'accepted')),
  public boolean not null default false,
  data jsonb not null check (jsonb_typeof(data->'genes') = 'array'),
  updated timestamptz not null default now()
);

create table if not exists public.lt_genome_notes (
  id uuid primary key default gen_random_uuid(),
  passport uuid not null references public.lt_genomes (passport) on delete cascade,
  address integer,
  author uuid not null references auth.users (id) on delete cascade,
  name text not null,
  body text not null check (length(btrim(body)) between 1 and 4000),
  created timestamptz not null default now()
);
create index if not exists lt_genome_note_passport on public.lt_genome_notes (passport, created);
create index if not exists lt_genome_note_author on public.lt_genome_notes (author, created);

alter table public.lt_admins enable row level security;
alter table public.lt_genomes enable row level security;
alter table public.lt_genome_notes enable row level security;
revoke all on table public.lt_admins, public.lt_genomes, public.lt_genome_notes from anon, authenticated;

create or replace function public.lt_is_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select auth.uid() is not null and exists (
    select 1 from public.lt_admins where email = lower(coalesce(auth.jwt()->>'email', '')));
$$;

-- Who may discuss the genome: the passport owner or an administrator.
create or replace function public.lt_genome_discusses(passport_id uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select auth.uid() is not null and (
    exists (select 1 from public.lt_passports where id = passport_id and owner = auth.uid()) or public.lt_is_admin());
$$;

create or replace function public.lt_genome_get(passport_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  g public.lt_genomes;
  discuss boolean := public.lt_genome_discusses(passport_id);
begin
  select * into g from public.lt_genomes where passport = passport_id;
  if not found or not (discuss or (g.state = 'accepted' and g.public)) then return null; end if;
  return jsonb_build_object(
    'state', g.state, 'public', g.public, 'updated', g.updated, 'data', g.data, 'canDiscuss', discuss,
    'owner', exists (select 1 from public.lt_passports where id = passport_id and owner = auth.uid()),
    'notes', case when discuss then coalesce((
      select jsonb_agg(jsonb_build_object('id', n.id, 'address', n.address, 'name', n.name, 'body', n.body,
        'created', n.created, 'mine', n.author = auth.uid()) order by n.created)
      from public.lt_genome_notes n where n.passport = passport_id), '[]'::jsonb) else '[]'::jsonb end);
end;
$$;

-- A remark on one gene (address) or on the genome as a whole (address = null).
create or replace function public.lt_genome_note(passport_id uuid, gene integer, message text) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  g public.lt_genomes;
  note_id uuid;
begin
  if auth.uid() is null then raise exception 'signIn'; end if;
  select * into g from public.lt_genomes where passport = passport_id;
  if not found then raise exception 'missing'; end if;
  if not public.lt_genome_discusses(passport_id) then raise exception 'forbidden'; end if;
  if length(btrim(coalesce(message, ''))) not between 1 and 4000 then raise exception 'invalid'; end if;
  if gene is not null and not exists (
    select 1 from jsonb_array_elements(g.data->'genes') e where (e->>'address')::integer = gene) then
    raise exception 'invalid';
  end if;
  if (select count(*) from public.lt_genome_notes where author = auth.uid() and created > now() - interval '10 minutes') >= 30 then
    raise exception 'rate';
  end if;
  insert into public.lt_genome_notes (passport, address, author, name, body)
  values (passport_id, gene, auth.uid(),
    left(coalesce(nullif(auth.jwt()->'user_metadata'->>'name', ''), auth.jwt()->>'email', 'Living Things'), 120), btrim(message))
  returning id into note_id;
  return note_id;
end;
$$;

-- Acceptance: the passport owner only, and only a genome that is under discussion.
create or replace function public.lt_genome_accept(passport_id uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'signIn'; end if;
  if not exists (select 1 from public.lt_passports where id = passport_id and owner = auth.uid()) then raise exception 'forbidden'; end if;
  update public.lt_genomes set state = 'accepted', updated = now() where passport = passport_id and state = 'discussion';
  if not found then raise exception 'invalid'; end if;
end;
$$;

-- Whether an accepted genome is shown to everyone is the owner’s decision.
create or replace function public.lt_genome_publish(passport_id uuid, show boolean) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then raise exception 'signIn'; end if;
  if not exists (select 1 from public.lt_passports where id = passport_id and owner = auth.uid()) then raise exception 'forbidden'; end if;
  update public.lt_genomes set public = coalesce(show, false), updated = now() where passport = passport_id and state = 'accepted';
  if not found then raise exception 'invalid'; end if;
end;
$$;

revoke execute on function public.lt_is_admin(), public.lt_genome_discusses(uuid), public.lt_genome_get(uuid),
  public.lt_genome_note(uuid, integer, text), public.lt_genome_accept(uuid), public.lt_genome_publish(uuid, boolean) from public;
grant execute on function public.lt_genome_get(uuid) to anon, authenticated;
grant execute on function public.lt_genome_note(uuid, integer, text), public.lt_genome_accept(uuid),
  public.lt_genome_publish(uuid, boolean) to authenticated;

commit;
