-- À coller dans Supabase > SQL Editor > New query, puis « Run » (sans risque si tu le relances).
-- Garde automatiquement d'anciennes versions de ta sauvegarde (bouton « Sauvegardes » dans Ton compte).
create table if not exists public.save_versions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  mt bigint,
  created_at timestamptz not null default now(),
  uniq int not null default 0,
  total int not null default 0,
  coins numeric not null default 0,
  data jsonb not null
);
create index if not exists save_versions_user on public.save_versions(user_id, id desc);
alter table public.save_versions enable row level security;
revoke all on public.save_versions from anon, authenticated;

create or replace function public._card_stats(d jsonb, out u int, out t int)
language sql immutable as $$
  select coalesce(count(*) filter (where (value)::numeric>0),0)::int,
         coalesce(sum((value)::numeric) filter (where (value)::numeric>0),0)::int
  from jsonb_each_text(coalesce(d->'cards','{}'::jsonb));
$$;

create or replace function public._archive_save() returns trigger
language plpgsql security definer set search_path=public as $$
declare ou int; ot int; nu int; nt int; last_t timestamptz;
begin
  if old.data is null then return new; end if;
  select u,t into ou,ot from public._card_stats(old.data);
  select u,t into nu,nt from public._card_stats(new.data);
  select max(created_at) into last_t from public.save_versions where user_id=old.user_id;
  if ou>nu or last_t is null or last_t < now() - interval '10 minutes' then
    if ou>0 or (old.data->>'coins') is not null then
      insert into public.save_versions(user_id,mt,uniq,total,coins,data)
      values(old.user_id,old.mt,ou,ot,coalesce((old.data->>'coins')::numeric,0),old.data);
    end if;
    delete from public.save_versions v where v.user_id=old.user_id
      and v.id not in (select id from public.save_versions where user_id=old.user_id order by id desc limit 40)
      and v.id not in (select id from public.save_versions where user_id=old.user_id order by uniq desc, id desc limit 10);
  end if;
  return new;
end $$;

drop trigger if exists saves_archive on public.saves;
create trigger saves_archive before update on public.saves
  for each row execute function public._archive_save();

create or replace function public.save_versions_list()
returns table(id bigint, created_at timestamptz, uniq int, total int, coins numeric)
language sql security definer set search_path=public as $$
  select id,created_at,uniq,total,coins from public.save_versions
  where user_id=auth.uid() order by id desc limit 50;
$$;

create or replace function public.save_version_get(p_id bigint) returns jsonb
language sql security definer set search_path=public as $$
  select data from public.save_versions where id=p_id and user_id=auth.uid();
$$;

grant execute on function public.save_versions_list() to authenticated;
grant execute on function public.save_version_get(bigint) to authenticated;
