-- Access fixes found in the 2026-11-29 review.
--
-- 1. Old versions of a withdrawn passport stayed readable. The version policy only looked at
--    the status of the version itself, so after an owner turned a published passport private
--    or back into a draft, its earlier public versions were still served to anyone with the id.
--    Now a version is public only while the passport itself is published and public.
--
-- 2. Comments had no rate limit, and every comment emails the owner. One account could flood
--    the owner's mailbox and use up the SMTP sending quota. Now an account may post at most
--    10 comments in 10 minutes; the client shows the existing "rate" message.
--
-- Safe to run more than once (e.g. by hand in the SQL editor and again by the GitHub integration).

drop policy if exists lt_read_versions on public.lt_versions;
create policy lt_read_versions on public.lt_versions for select to anon, authenticated
  using (exists (select 1 from public.lt_passports p where p.id = passport
    and (p.owner = (select auth.uid())
      or (p.status = 'published' and p.visibility = 'public'
        and lt_versions.status = 'published' and lt_versions.visibility = 'public'))));

create or replace function public.lt_limit_comments() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (select count(*) from public.lt_comments
      where author = new.author and created > now() - interval '10 minutes') >= 10 then
    raise exception 'rate';
  end if;
  return new;
end;
$$;
revoke all on function public.lt_limit_comments() from public, anon, authenticated;

drop trigger if exists lt_limit_comments on public.lt_comments;
create trigger lt_limit_comments before insert on public.lt_comments
  for each row execute function public.lt_limit_comments();
