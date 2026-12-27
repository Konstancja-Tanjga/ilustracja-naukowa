-- Accounts for World of Sketches: finished lessons kept per Google account.
-- Each row is one lesson; `ukonczona_dnia` null means the lesson was un-ticked.
-- `updated_at` is when the change was made on the device and decides
-- conflicts: the trigger below keeps a row's newer state, so a late or
-- repeated upload never undoes a newer change.

create table public.lesson_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  klucz text not null check (klucz ~ '^[a-z0-9-]{1,80}/[a-z0-9-]{1,80}$'),
  ukonczona_dnia date,
  updated_at timestamptz not null,
  synced_at timestamptz not null default now(),
  primary key (user_id, klucz)
);

alter table public.lesson_progress enable row level security;

create policy "own rows: read" on public.lesson_progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows: insert" on public.lesson_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own rows: update" on public.lesson_progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Newer change wins; an older one leaves the row as it is.
create function public.lesson_progress_newer_wins() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.updated_at < old.updated_at then
    return old;
  end if;
  new.synced_at := now();
  return new;
end;
$$;

create trigger lesson_progress_newer_wins
  before update on public.lesson_progress
  for each row execute function public.lesson_progress_newer_wins();

-- At most 500 rows per account (the whole course has far fewer lessons), so
-- one account cannot fill the database.
create function public.lesson_progress_limit() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.lesson_progress where user_id = new.user_id) >= 500 then
    raise exception 'too many lessons for one account' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger lesson_progress_limit
  before insert on public.lesson_progress
  for each row execute function public.lesson_progress_limit();

revoke all on public.lesson_progress from anon;
grant select, insert, update on public.lesson_progress to authenticated;
