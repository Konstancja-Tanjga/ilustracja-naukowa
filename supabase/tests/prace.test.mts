/**
 * The migrations on a real Postgres (PGlite, in-process), with a stub of the
 * parts of Supabase they rely on: auth.users, auth.uid() from the request's
 * claim, the roles, and storage's buckets and objects.
 */
import { PGlite } from '@electric-sql/pglite';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { before, test } from 'node:test';

const A = '00000000-0000-4000-8000-00000000000a';
const B = '00000000-0000-4000-8000-00000000000b';
const MIGRACJE = path.join(import.meta.dirname, '..', 'migrations');
const uuid = (n: number) => `11111111-1111-4111-8111-${String(n).padStart(12, '0')}`;

let db: PGlite;

/** One statement as a signed-in person, or as a visitor (null). */
async function jako<T = Record<string, unknown>>(kto: string | null, sql: string, params: unknown[] = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${kto ?? ''}', false); set role ${kto ? 'authenticated' : 'anon'};`);
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec('reset role');
  }
}

const praca = (kto: string, id: string, tytul: string, kiedy: string, usunieta: string | null = null) =>
  jako<{ tytul: string; updated_at: Date; deleted_at: Date | null }>(
    kto,
    `insert into public.works (user_id, id, tytul, data, updated_at, deleted_at) values ($1, $2, $3, '2026-12-01', $4, $5)
     on conflict (user_id, id) do update set tytul = excluded.tytul, updated_at = excluded.updated_at, deleted_at = excluded.deleted_at
     returning tytul, updated_at, deleted_at`,
    [kto, id, tytul, kiedy, usunieta],
  );
const zdjecie = (kto: string | null, nazwa: string) =>
  jako(kto, `insert into storage.objects (bucket_id, name) values ('prace', $1)`, [nazwa]);

before(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, unique (bucket_id, name));
    create function storage.foldername(name text) returns text[] language sql immutable
      as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    alter table storage.objects enable row level security;
    grant usage on schema auth, storage, public to anon, authenticated;
    grant select, insert, update, delete on storage.objects to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
    insert into auth.users values ('${A}'), ('${B}');
  `);
  for (const plik of readdirSync(MIGRACJE).filter((p) => p.endsWith('.sql')).sort()) {
    await db.exec(readFileSync(path.join(MIGRACJE, plik), 'utf8'));
  }
});

test('works: the newer change wins, and the answer says what the row is now', async () => {
  await praca(A, uuid(1), 'nowszy', '2026-12-02T10:00:00Z');
  const [w] = await praca(A, uuid(1), 'starszy', '2026-12-01T10:00:00Z');
  assert.equal(w.tytul, 'nowszy');
  await praca(A, uuid(1), 'nowszy', '2026-12-03T10:00:00Z', '2026-12-03T10:00:00Z');
  const [u] = await praca(A, uuid(1), 'spóźniony', '2026-12-02T12:00:00Z');
  assert.notEqual(u.deleted_at, null, 'a late write does not bring back a deleted work');
});

test('works: a clock running ahead is held to five minutes', async () => {
  const [w] = await praca(A, uuid(2), 'z przyszłości', '2099-01-01T00:00:00Z');
  assert.ok(w.updated_at.getTime() < Date.now() + 6 * 60_000);
});

test('works: nobody reads or writes another account, visitors nothing', async () => {
  assert.equal((await jako(B, 'select * from public.works')).length, 0);
  await assert.rejects(jako(B, `insert into public.works (user_id, id, data, updated_at) values ($1, $2, '2026-12-01', now())`, [A, uuid(3)]));
  assert.equal((await jako(B, `update public.works set tytul = 'cudza' returning id`)).length, 0);
  await assert.rejects(jako(null, 'select * from public.works'));
  await assert.rejects(jako(A, 'delete from public.works'));
});

test('works: 200 at a time; one more is refused, a change to one of them is not', async () => {
  for (let i = 0; i < 200; i++) await praca(B, uuid(1000 + i), 'x', '2026-12-01T10:00:00Z');
  await assert.rejects(praca(B, uuid(5000), 'za dużo', '2026-12-01T10:00:00Z'), /too many works/);
  const [w] = await praca(B, uuid(1000), 'zmieniona', '2026-12-02T10:00:00Z');
  assert.equal(w.tytul, 'zmieniona');
});

test('photos: only under my own id, only <uuid>.jpg, invisible to others', async () => {
  await zdjecie(A, `${A}/${uuid(1)}.jpg`);
  await assert.rejects(zdjecie(A, `${B}/${uuid(1)}.jpg`));
  await assert.rejects(zdjecie(A, `${A}/skrypt.html`));
  await assert.rejects(zdjecie(A, `${A}/x/${uuid(1)}.jpg`));
  await assert.rejects(zdjecie(null, `${A}/${uuid(2)}.jpg`));
  assert.equal((await jako(A, 'select * from storage.objects')).length, 1);
  assert.equal((await jako(B, 'select * from storage.objects')).length, 0);
  assert.equal((await jako(B, 'delete from storage.objects returning id')).length, 0);
  assert.equal((await jako(A, 'delete from storage.objects returning id')).length, 1);
});

test('photos: at most 200 per account', async () => {
  for (let i = 0; i < 200; i++) await zdjecie(B, `${B}/${uuid(i)}.jpg`);
  await assert.rejects(zdjecie(B, `${B}/${uuid(900)}.jpg`));
});

test('assistant: ten questions a day per account, a hundred for the course, none for visitors', async () => {
  const pytaj = async (kto: string | null) => (await jako<{ w: string }>(kto, 'select public.zuzyj_pytanie() as w'))[0].w;
  for (let i = 0; i < 10; i++) assert.equal(await pytaj(A), 'ok');
  assert.equal(await pytaj(A), 'limit-konta');
  await assert.rejects(pytaj(null));
  await assert.rejects(jako(A, 'select * from public.assistant_usage'));
  await assert.rejects(jako(A, 'update public.assistant_usage set ile = 0'));
  await db.exec(`insert into auth.users select gen_random_uuid() from generate_series(1, 9);
    insert into public.assistant_usage select id, (now() at time zone 'Europe/Warsaw')::date, 10 from auth.users where id not in ('${A}', '${B}');`);
  assert.equal(await pytaj(B), 'limit-kursu');
});

test('deleting an account takes its works and counts with it', async () => {
  await db.exec(`delete from auth.users where id = '${A}'`);
  assert.equal((await db.query(`select 1 from public.works where user_id = '${A}'`)).rows.length, 0);
});
