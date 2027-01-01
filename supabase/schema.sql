create table if not exists items(id text primary key, kind text not null check(kind in ('task','link','check','journal','log','set')), data jsonb not null default '{}', updated_at timestamptz default now());
alter table items enable row level security;
drop policy if exists tim on items;
create policy tim on items for all to authenticated using (auth.jwt()->>'email'='tim@asistentani.local') with check (auth.jwt()->>'email'='tim@asistentani.local');
create or replace function patch_item(p_id text,p_kind text,p_patch jsonb) returns void language sql security invoker as $$
 insert into items(id,kind,data) values(p_id,p_kind,p_patch)
 on conflict(id) do update set data=items.data||excluded.data, updated_at=now() $$;
alter publication supabase_realtime add table items;
-- Data awal diisi otomatis oleh aplikasi saat login pertama jika tabel kosong.
