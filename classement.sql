-- Classements mondiaux de Kartopia (pseudos, Top 5 par jeu, joueurs les plus riches).
-- À lancer UNE fois dans Supabase : SQL Editor > New query > coller tout > Run.
-- Tu peux le relancer sans risque : il ne casse rien s'il existe déjà.

-- 1) Tables. Personne ne peut les lire ou les écrire directement :
--    tout passe par les fonctions plus bas, qui ne montrent que pseudo, score et pièces.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  pseudo text not null,
  coins bigint not null default 0,
  updated_at timestamptz not null default now(),
  constraint pseudo_len check (char_length(pseudo) between 3 and 16)
);
create unique index if not exists profiles_pseudo_uniq on public.profiles (lower(pseudo));

create table if not exists public.scores (
  user_id uuid not null references auth.users(id) on delete cascade,
  game text not null,
  score bigint not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, game),
  constraint game_len check (char_length(game) between 1 and 24)
);

alter table public.profiles enable row level security;
alter table public.scores enable row level security;
revoke all on public.profiles from anon, authenticated;
revoke all on public.scores from anon, authenticated;

-- 2) Fonctions
create or replace function public.my_pseudo()
returns text language sql stable security definer set search_path = public as $$
  select pseudo from public.profiles where user_id = auth.uid()
$$;

create or replace function public.set_pseudo(p text)
returns void language plpgsql security definer set search_path = public as $$
declare v text := btrim(coalesce(p, ''));
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if v !~ '^[A-Za-z0-9À-ÿ _-]{3,16}$' then raise exception 'invalid_pseudo'; end if;
  insert into public.profiles (user_id, pseudo) values (auth.uid(), v)
  on conflict (user_id) do update set pseudo = excluded.pseudo, updated_at = now();
end $$;

-- p = {"jeu": score, ...} : garde le meilleur score de chaque jeu pour le joueur connecté
create or replace function public.submit_scores(p jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare k text; v numeric;
begin
  if auth.uid() is null then return; end if;
  if not exists (select 1 from public.profiles where user_id = auth.uid()) then return; end if;
  if (select count(*) from jsonb_object_keys(p)) > 200 then return; end if;
  for k, v in select key, value::numeric from jsonb_each_text(p) loop
    if char_length(k) between 1 and 24 and v > 0 and v <= 1000000000000 then
      insert into public.scores (user_id, game, score) values (auth.uid(), k, floor(v)::bigint)
      on conflict (user_id, game) do update
        set score = greatest(public.scores.score, excluded.score),
            updated_at = case when excluded.score > public.scores.score then now() else public.scores.updated_at end;
    end if;
  end loop;
end $$;

create or replace function public.set_wealth(p_coins bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  update public.profiles
     set coins = greatest(0, least(coalesce(p_coins, 0), 1000000000000)), updated_at = now()
   where user_id = auth.uid();
end $$;

create or replace function public.top_scores(p_game text, p_n int default 5)
returns table (pseudo text, score bigint) language sql stable security definer set search_path = public as $$
  select p.pseudo, s.score
    from public.scores s join public.profiles p on p.user_id = s.user_id
   where s.game = p_game
   order by s.score desc, s.updated_at asc
   limit least(greatest(coalesce(p_n, 5), 1), 50)
$$;

-- Place du joueur connecté dans le classement d'un jeu (même ordre que top_scores)
create or replace function public.my_rank(p_game text)
returns table (rank bigint, score bigint) language sql stable security definer set search_path = public as $$
  select (select count(*) + 1 from public.scores o
           where o.game = p_game
             and (o.score > s.score or (o.score = s.score and o.updated_at < s.updated_at))) as rank,
         s.score
    from public.scores s
   where s.user_id = auth.uid() and s.game = p_game
$$;

create or replace function public.top_rich(p_n int default 10)
returns table (pseudo text, coins bigint) language sql stable security definer set search_path = public as $$
  select p.pseudo, p.coins
    from public.profiles p
   order by p.coins desc, p.updated_at asc
   limit least(greatest(coalesce(p_n, 10), 1), 50)
$$;

-- 3) Droits : tout le monde peut voir les classements, seuls les joueurs connectés écrivent
revoke execute on function public.my_pseudo() from public, anon;
revoke execute on function public.set_pseudo(text) from public, anon;
revoke execute on function public.submit_scores(jsonb) from public, anon;
revoke execute on function public.set_wealth(bigint) from public, anon;
revoke execute on function public.top_scores(text, int) from public;
revoke execute on function public.top_rich(int) from public;

grant execute on function public.my_pseudo() to authenticated;
grant execute on function public.set_pseudo(text) to authenticated;
grant execute on function public.submit_scores(jsonb) to authenticated;
grant execute on function public.set_wealth(bigint) to authenticated;
grant execute on function public.top_scores(text, int) to anon, authenticated;
grant execute on function public.top_rich(int) to anon, authenticated;
revoke execute on function public.my_rank(text) from public, anon;
grant execute on function public.my_rank(text) to authenticated;

-- Place du joueur connecté parmi les plus riches (même ordre que top_rich)
create or replace function public.my_rich_rank()
returns table (rank bigint, coins bigint) language sql stable security definer set search_path = public as $$
  select (select count(*) + 1 from public.profiles o
           where o.coins > p.coins or (o.coins = p.coins and o.updated_at < p.updated_at)) as rank,
         p.coins
    from public.profiles p
   where p.user_id = auth.uid()
$$;
revoke execute on function public.my_rich_rank() from public, anon;
grant execute on function public.my_rich_rank() to authenticated;
