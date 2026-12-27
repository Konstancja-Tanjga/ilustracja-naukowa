-- "Moje prace" on the account, and the assistant's daily allowance.
--
-- `works` holds a work's text and dates; its photo is one file in the private
-- bucket `prace`, at <user id>/<work id>.jpg. A photo never changes: a work
-- with another photo is another work. `updated_at` is when the change was
-- made on the device; the newer change wins, a deletion included
-- (`deleted_at`), so a late or repeated upload never undoes a newer one.

-- Helpers the policies call; not a schema the API exposes.
create schema if not exists private;
grant usage on schema private to authenticated;

create table public.works (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  modul text not null default '' check (modul ~ '^[a-z0-9-]{0,80}$'),
  tytul text not null default '' check (char_length(tytul) <= 300),
  notatka text not null default '' check (char_length(notatka) <= 10000),
  data date not null,
  ocena jsonb check (ocena is null or (jsonb_typeof(ocena) = 'object' and pg_column_size(ocena) <= 40000)),
  updated_at timestamptz not null,
  synced_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (user_id, id)
);

alter table public.works enable row level security;

create policy "own rows: read" on public.works
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows: insert" on public.works
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own rows: update" on public.works
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Newer change wins. A device clock running ahead is held to five minutes, so
-- the row stays changeable from other devices.
create function public.works_newer_wins() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := least(new.updated_at, now() + interval '5 minutes');
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return old;
  end if;
  new.synced_at := now();
  return new;
end;
$$;

create trigger works_newer_wins
  before insert or update on public.works
  for each row execute function public.works_newer_wins();

-- At most 200 works at a time and 900 rows with the deleted ones (the client
-- reads them in one page of 1000), so one account cannot fill the project.
create function public.works_limit() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.works where user_id = new.user_id and id = new.id) then
    return new; -- an upsert of a work already here
  end if;
  if (select count(*) from public.works where user_id = new.user_id) >= 900
    or (new.deleted_at is null
        and (select count(*) from public.works where user_id = new.user_id and deleted_at is null) >= 200) then
    raise exception 'too many works for one account' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger works_limit
  before insert on public.works
  for each row execute function public.works_limit();

revoke all on public.works from anon, authenticated;
grant select, insert, update on public.works to authenticated;

-- The photos: private, JPEG only, at most 3 MB each (the course sends them
-- re-encoded to 1600 px), at most 200 per account.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('prace', 'prace', false, 3145728, array['image/jpeg'])
on conflict (id) do nothing;

create function private.moich_zdjec() returns bigint
language sql stable security definer set search_path = '' as $$
  select count(*) from storage.objects
  where bucket_id = 'prace' and name like (select auth.uid())::text || '/%'
$$;
revoke all on function private.moich_zdjec() from public, anon;
grant execute on function private.moich_zdjec() to authenticated;

create policy "prace: read own" on storage.objects
  for select to authenticated
  using (bucket_id = 'prace' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "prace: add own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'prace'
    and name ~ ('^' || (select auth.uid())::text || '/[0-9a-f-]{36}\.jpg$')
    and (select private.moich_zdjec()) < 200
  );
create policy "prace: delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'prace' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- The assistant: each question costs money, so an account may ask 10 times a
-- day and all accounts together 100. The limits live here, not in a parameter,
-- because anyone signed in can call the function; all it can do for them is
-- use up their own allowance.
create table public.assistant_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  dzien date not null,
  ile integer not null default 0,
  primary key (user_id, dzien)
);
create index assistant_usage_dzien on public.assistant_usage (dzien);
alter table public.assistant_usage enable row level security;
revoke all on public.assistant_usage from anon, authenticated;

-- Takes one question from today's allowance: 'ok', 'limit-konta' or 'limit-kursu'.
create function public.zuzyj_pytanie() returns text
language plpgsql security definer set search_path = '' as $$
declare
  ja uuid := auth.uid();
  dzis date := (now() at time zone 'Europe/Warsaw')::date;
begin
  if ja is null then
    raise exception 'not signed in' using errcode = 'insufficient_privilege';
  end if;
  -- One at a time, so questions sent together cannot slip past either limit.
  perform pg_advisory_xact_lock(hashtext('zuzyj_pytanie'));
  if coalesce((select ile from public.assistant_usage where user_id = ja and dzien = dzis), 0) >= 10 then
    return 'limit-konta';
  end if;
  if coalesce((select sum(ile) from public.assistant_usage where dzien = dzis), 0) >= 100 then
    return 'limit-kursu';
  end if;
  insert into public.assistant_usage as u (user_id, dzien, ile) values (ja, dzis, 1)
  on conflict (user_id, dzien) do update set ile = u.ile + 1;
  return 'ok';
end;
$$;
revoke all on function public.zuzyj_pytanie() from public, anon;
grant execute on function public.zuzyj_pytanie() to authenticated;
