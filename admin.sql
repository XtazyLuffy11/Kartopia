-- Compte administrateur invisible de Kartopia.
-- À lancer dans Supabase : SQL Editor > New query > coller tout > Run (tu peux le relancer sans risque).
--
-- ÉTAPES :
--  1. Dans le jeu, crée le compte admin (bouton « Se connecter », e-mail différent du tien) et choisis-lui un pseudo.
--  2. Remplace ADMIN@EXEMPLE.COM tout en bas par l'e-mail de ce compte, puis lance ce script.
--  3. Reconnecte-toi avec ce compte : un bouton « Admin » apparaît dans « Ton compte ».
-- Ce compte n'apparaît dans aucun classement et personne ne peut le retrouver par pseudo ou code ami.

alter table public.profiles add column if not exists hidden boolean not null default false;

create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Un profil d'admin est toujours caché
create or replace function public._hide_admin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.hidden := exists (select 1 from public.admins where user_id = new.user_id);
  return new;
end $$;
drop trigger if exists profiles_hide_admin on public.profiles;
create trigger profiles_hide_admin before insert or update on public.profiles
  for each row execute function public._hide_admin();

-- Classements : l'admin n'y est jamais (sauf sa propre ligne pour lui-même)
create or replace function public.top_scores(p_game text, p_n int default 5)
returns table (pseudo text, score bigint, avatar int) language sql stable security definer set search_path = public as $$
  select p.pseudo, s.score, p.avatar
    from public.scores s join public.profiles p on p.user_id = s.user_id
   where s.game = p_game and not p.hidden
   order by s.score desc, s.updated_at asc
   limit least(greatest(coalesce(p_n, 5), 1), 50)
$$;

create or replace function public.top_rich(p_n int default 10)
returns table (pseudo text, coins bigint, avatar int) language sql stable security definer set search_path = public as $$
  select p.pseudo, p.coins, p.avatar
    from public.profiles p
   where not p.hidden
   order by p.coins desc, p.updated_at asc
   limit least(greatest(coalesce(p_n, 10), 1), 50)
$$;

create or replace function public.my_rank(p_game text)
returns table (rank bigint, score bigint) language sql stable security definer set search_path = public as $$
  select (select count(*) + 1 from public.scores o join public.profiles op on op.user_id = o.user_id
           where o.game = p_game and not op.hidden
             and (o.score > s.score or (o.score = s.score and o.updated_at < s.updated_at))) as rank,
         s.score
    from public.scores s
   where s.user_id = auth.uid() and s.game = p_game
$$;

create or replace function public.my_rich_rank()
returns table (rank bigint, coins bigint) language sql stable security definer set search_path = public as $$
  select (select count(*) + 1 from public.profiles o
           where not o.hidden and (o.coins > p.coins or (o.coins = p.coins and o.updated_at < p.updated_at))) as rank,
         p.coins
    from public.profiles p
   where p.user_id = auth.uid()
$$;

-- Personne ne retrouve l'admin par pseudo ou par code ami (amis, échanges, collection…)
create or replace function public._pid(p text)
returns uuid language sql stable security definer set search_path = public as $$
  select user_id from public.profiles
   where not hidden
     and case when btrim(coalesce(p, '')) ~ '^#[0-9]{6}$'
              then fcode = substr(btrim(p), 2)
              else lower(pseudo) = lower(btrim(coalesce(p, ''))) end
$$;
revoke execute on function public._pid(text) from public, anon, authenticated;

-- Marché : les annonces de l'admin ne sont pas visibles des autres
create or replace function public.mk_browse()
returns table (id bigint, card text, price int, seller text, mine boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.id, l.card, l.price, p.pseudo, (l.seller = auth.uid()), l.created_at
    from public.mk_listings l
    join public.profiles p on p.user_id = l.seller
   where l.status = 'open' and auth.uid() is not null and (not p.hidden or l.seller = auth.uid())
   order by l.created_at desc
   limit 600
$$;

-- ===== À MODIFIER : l'e-mail du compte admin (créé d'abord dans le jeu) =====
insert into public.admins (user_id)
  select id from auth.users where lower(email) = lower('ADMIN@EXEMPLE.COM')
  on conflict do nothing;
update public.profiles set hidden = true where user_id in (select user_id from public.admins);
