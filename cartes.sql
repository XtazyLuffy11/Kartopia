-- Marché de cartes entre joueurs + échanges entre amis.
-- À lancer UNE fois dans Supabase : SQL Editor > New query > coller tout > Run.
-- (après amis.sql). Tu peux le relancer sans risque.

-- ============ Boîte de réception : cartes / pièces à récupérer ============
create table if not exists public.mk_inbox (
  id bigserial primary key,
  uid uuid not null references auth.users(id) on delete cascade,
  kind text not null,                 -- sale | buy | return | trade
  card text,
  qty int not null default 0,
  amount int not null default 0,
  note text,
  created_at timestamptz not null default now(),
  acked boolean not null default false
);
create index if not exists mk_inbox_uid on public.mk_inbox (uid) where not acked;
alter table public.mk_inbox enable row level security;
revoke all on public.mk_inbox from anon, authenticated;

-- ============ Annonces du marché ============
create table if not exists public.mk_listings (
  id bigserial primary key,
  seller uuid not null references auth.users(id) on delete cascade,
  card text not null,
  price int not null check (price between 1 and 999999),
  status text not null default 'open' check (status in ('open','sold','cancelled')),
  buyer uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  closed_at timestamptz
);
create index if not exists mk_listings_open on public.mk_listings (status, created_at desc);
create index if not exists mk_listings_seller on public.mk_listings (seller) where status = 'open';
alter table public.mk_listings enable row level security;
revoke all on public.mk_listings from anon, authenticated;

create or replace function public.mk_list(p_card text, p_price int)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_id bigint;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not exists (select 1 from public.profiles where user_id = v_me and pseudo is not null) then raise exception 'no_profile'; end if;
  if p_card is null or length(p_card) = 0 or length(p_card) > 120 then raise exception 'bad_card'; end if;
  if p_price is null or p_price < 1 or p_price > 999999 then raise exception 'bad_price'; end if;
  if (select count(*) from public.mk_listings where seller = v_me and status = 'open') >= 30 then raise exception 'too_many'; end if;
  insert into public.mk_listings (seller, card, price) values (v_me, p_card, p_price) returning id into v_id;
  return v_id;
end $$;

create or replace function public.mk_cancel(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_card text;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  update public.mk_listings set status = 'cancelled', closed_at = now()
   where id = p_id and seller = v_me and status = 'open' returning card into v_card;
  if not found then raise exception 'not_open'; end if;
  insert into public.mk_inbox (uid, kind, card, qty) values (v_me, 'return', v_card, 1);
end $$;

create or replace function public.mk_buy(p_id bigint)
returns int language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_l public.mk_listings; v_net int; v_name text;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not exists (select 1 from public.profiles where user_id = v_me and pseudo is not null) then raise exception 'no_profile'; end if;
  select * into v_l from public.mk_listings where id = p_id for update;
  if not found or v_l.status <> 'open' then raise exception 'gone'; end if;
  if v_l.seller = v_me then raise exception 'own'; end if;
  update public.mk_listings set status = 'sold', buyer = v_me, closed_at = now() where id = p_id;
  select pseudo into v_name from public.profiles where user_id = v_me;
  v_net := floor(v_l.price * 0.92);
  insert into public.mk_inbox (uid, kind, card, qty, amount, note) values (v_l.seller, 'sale', v_l.card, 0, v_net, v_name);
  insert into public.mk_inbox (uid, kind, card, qty, note) values (v_me, 'buy', v_l.card, 1, null);
  return v_l.price;
end $$;

create or replace function public.mk_browse()
returns table (id bigint, card text, price int, seller text, mine boolean, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.id, l.card, l.price, p.pseudo, (l.seller = auth.uid()), l.created_at
    from public.mk_listings l
    join public.profiles p on p.user_id = l.seller
   where l.status = 'open' and auth.uid() is not null
   order by l.created_at desc
   limit 600
$$;

-- ============ Récupération (idempotente côté client) ============
create or replace function public.mk_pending()
returns table (id bigint, kind text, card text, qty int, amount int, note text)
language sql stable security definer set search_path = public as $$
  select i.id, i.kind, i.card, i.qty, i.amount, i.note
    from public.mk_inbox i
   where i.uid = auth.uid() and not i.acked
   order by i.id
   limit 300
$$;

create or replace function public.mk_ack(p_ids bigint[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  update public.mk_inbox set acked = true where uid = auth.uid() and id = any(p_ids);
end $$;

-- ============ Échanges entre amis ============
create table if not exists public.trades (
  id bigserial primary key,
  a uuid not null references auth.users(id) on delete cascade,   -- celui qui propose
  b uuid not null references auth.users(id) on delete cascade,   -- celui qui reçoit la proposition
  a_cards jsonb not null default '{}'::jsonb,
  a_coins int not null default 0,
  b_cards jsonb not null default '{}'::jsonb,
  b_coins int not null default 0,
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists trades_a on public.trades (a);
create index if not exists trades_b on public.trades (b);
alter table public.trades enable row level security;
revoke all on public.trades from anon, authenticated;

create or replace function public._trade_ok(j jsonb)
returns boolean language plpgsql immutable as $$
declare k text; v jsonb; n int := 0;
begin
  if jsonb_typeof(j) <> 'object' then return false; end if;
  for k, v in select * from jsonb_each(j) loop
    if length(k) > 120 or jsonb_typeof(v) <> 'number' then return false; end if;
    if (v::text)::numeric <> floor((v::text)::numeric) or (v::text)::numeric < 1 or (v::text)::numeric > 50 then return false; end if;
    n := n + (v::text)::int;
  end loop;
  return n <= 50;
end $$;

-- rend les cartes/pièces d'une proposition à quelqu'un via la boîte
create or replace function public._trade_give(p_to uuid, p_cards jsonb, p_coins int, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare k text; v jsonb;
begin
  for k, v in select * from jsonb_each(p_cards) loop
    insert into public.mk_inbox (uid, kind, card, qty, note) values (p_to, 'trade', k, (v::text)::int, p_note);
  end loop;
  if p_coins > 0 then
    insert into public.mk_inbox (uid, kind, card, qty, amount, note) values (p_to, 'trade', null, 0, p_coins, p_note);
  end if;
end $$;
revoke execute on function public._trade_give(uuid, jsonb, int, text) from public, anon, authenticated;

create or replace function public.trade_create(p_pseudo text, p_a_cards jsonb, p_a_coins int, p_b_cards jsonb, p_b_coins int)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_t uuid := public._pid(p_pseudo); v_id bigint;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if v_t is null or v_t = v_me then raise exception 'not_found'; end if;
  if not exists (select 1 from public.friend_links where status = 'accepted' and ((a = v_me and b = v_t) or (a = v_t and b = v_me))) then raise exception 'not_friends'; end if;
  if not public._trade_ok(coalesce(p_a_cards, '{}'::jsonb)) or not public._trade_ok(coalesce(p_b_cards, '{}'::jsonb)) then raise exception 'bad_cards'; end if;
  if coalesce(p_a_coins, 0) < 0 or coalesce(p_b_coins, 0) < 0 or coalesce(p_a_coins, 0) > 9999999 or coalesce(p_b_coins, 0) > 9999999 then raise exception 'bad_coins'; end if;
  if coalesce(p_a_cards, '{}'::jsonb) = '{}'::jsonb and coalesce(p_a_coins, 0) = 0 and coalesce(p_b_cards, '{}'::jsonb) = '{}'::jsonb and coalesce(p_b_coins, 0) = 0 then raise exception 'empty'; end if;
  if (select count(*) from public.trades where a = v_me and status = 'pending') >= 10 then raise exception 'too_many'; end if;
  insert into public.trades (a, b, a_cards, a_coins, b_cards, b_coins)
  values (v_me, v_t, coalesce(p_a_cards, '{}'::jsonb), coalesce(p_a_coins, 0), coalesce(p_b_cards, '{}'::jsonb), coalesce(p_b_coins, 0))
  returning id into v_id;
  return v_id;
end $$;

-- vue du joueur : "give" = ce que JE donne, "get" = ce que JE reçois
create or replace function public.trade_list()
returns table (id bigint, dir text, pseudo text, avatar int, give_cards jsonb, give_coins int, get_cards jsonb, get_coins int, status text, at timestamptz)
language sql stable security definer set search_path = public as $$
  select t.id,
         case when t.a = auth.uid() then 'out' else 'in' end,
         p.pseudo, p.avatar,
         case when t.a = auth.uid() then t.a_cards else t.b_cards end,
         case when t.a = auth.uid() then t.a_coins else t.b_coins end,
         case when t.a = auth.uid() then t.b_cards else t.a_cards end,
         case when t.a = auth.uid() then t.b_coins else t.a_coins end,
         t.status, t.updated_at
    from public.trades t
    join public.profiles p on p.user_id = case when t.a = auth.uid() then t.b else t.a end
   where (t.a = auth.uid() or t.b = auth.uid())
     and (t.status = 'pending' or t.updated_at > now() - interval '3 days')
   order by (t.status = 'pending') desc, t.updated_at desc
   limit 60
$$;

create or replace function public.trade_accept(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); t public.trades; v_an text; v_bn text;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into t from public.trades where id = p_id for update;
  if not found or t.b <> v_me or t.status <> 'pending' then raise exception 'gone'; end if;
  if not exists (select 1 from public.friend_links where status = 'accepted' and ((a = t.a and b = t.b) or (a = t.b and b = t.a))) then raise exception 'not_friends'; end if;
  update public.trades set status = 'accepted', updated_at = now() where id = p_id;
  select pseudo into v_an from public.profiles where user_id = t.a;
  select pseudo into v_bn from public.profiles where user_id = t.b;
  perform public._trade_give(t.a, t.b_cards, t.b_coins, v_bn);
  perform public._trade_give(t.b, t.a_cards, t.a_coins, v_an);
end $$;

create or replace function public.trade_decline(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); t public.trades;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into t from public.trades where id = p_id for update;
  if not found or t.b <> v_me or t.status <> 'pending' then raise exception 'gone'; end if;
  update public.trades set status = 'declined', updated_at = now() where id = p_id;
  perform public._trade_give(t.a, t.a_cards, t.a_coins, null);
end $$;

create or replace function public.trade_cancel(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); t public.trades;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into t from public.trades where id = p_id for update;
  if not found or t.a <> v_me or t.status <> 'pending' then raise exception 'gone'; end if;
  update public.trades set status = 'cancelled', updated_at = now() where id = p_id;
  perform public._trade_give(t.a, t.a_cards, t.a_coins, null);
end $$;

-- droits
do $$
declare f text;
begin
  foreach f in array array[
    'mk_list(text,int)','mk_cancel(bigint)','mk_buy(bigint)','mk_browse()','mk_pending()','mk_ack(bigint[])',
    'trade_create(text,jsonb,int,jsonb,int)','trade_list()','trade_accept(bigint)','trade_decline(bigint)','trade_cancel(bigint)'
  ] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- ============ Cartes recherchées (visibles par les amis) ============
create table if not exists public.wishes (
  uid uuid not null references auth.users(id) on delete cascade,
  card text not null,
  primary key (uid, card)
);
alter table public.wishes enable row level security;
revoke all on public.wishes from anon, authenticated;

create or replace function public.wish_set(p_cards text[])
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid();
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  delete from public.wishes where uid = v_me;
  insert into public.wishes (uid, card)
  select v_me, c from (select distinct c from unnest(coalesce(p_cards, '{}'::text[])) c where length(c) between 1 and 120 limit 100) x;
end $$;

create or replace function public.wish_get(p_pseudo text)
returns table (card text) language sql stable security definer set search_path = public as $$
  select w.card from public.wishes w
   where w.uid = public._pid(p_pseudo)
     and exists (select 1 from public.friend_links l where l.status = 'accepted'
                 and ((l.a = auth.uid() and l.b = w.uid) or (l.b = auth.uid() and l.a = w.uid)))
$$;

revoke execute on function public.wish_set(text[]) from public, anon;
grant execute on function public.wish_set(text[]) to authenticated;
revoke execute on function public.wish_get(text) from public, anon;
grant execute on function public.wish_get(text) to authenticated;

-- ===== Collection visible par les amis =====
create table if not exists public.col_pub (
  uid uuid primary key,
  cards jsonb not null default '{}'::jsonb,
  upd timestamptz not null default now()
);
alter table public.col_pub enable row level security;
revoke all on public.col_pub from anon, authenticated;

create or replace function public.col_set(p_cards jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid();
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if p_cards is null or jsonb_typeof(p_cards) <> 'object' then raise exception 'bad_input'; end if;
  if length(p_cards::text) > 200000 then raise exception 'too_big'; end if;
  insert into public.col_pub (uid, cards, upd) values (v_me, p_cards, now())
  on conflict (uid) do update set cards = excluded.cards, upd = now();
end $$;

create or replace function public.col_get(p_pseudo text)
returns jsonb language sql stable security definer set search_path = public as $$
  -- dernière sauvegarde en ligne de l'ami : pas besoin qu'il soit connecté maintenant
  select coalesce(s.data->'cards', '{}'::jsonb) from public.saves s
   where s.user_id = public._pid(p_pseudo)
     and exists (select 1 from public.friend_links l where l.status = 'accepted'
                 and ((l.a = auth.uid() and l.b = s.user_id) or (l.b = auth.uid() and l.a = s.user_id)))
$$;

revoke execute on function public.col_set(jsonb) from public, anon;
grant execute on function public.col_set(jsonb) to authenticated;
revoke execute on function public.col_get(text) from public, anon;
grant execute on function public.col_get(text) to authenticated;

-- ===== Contre-proposition : l'ami répond avec ce qu'il donne =====
alter table public.trades drop constraint if exists trades_status_check;
alter table public.trades add constraint trades_status_check
  check (status in ('pending','countered','accepted','declined','cancelled'));

-- B répond à la proposition de A en indiquant ce que B donne en échange
create or replace function public.trade_counter(p_id bigint, p_cards jsonb, p_coins int)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); t public.trades;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into t from public.trades where id = p_id for update;
  if not found or t.b <> v_me or t.status <> 'pending' then raise exception 'gone'; end if;
  if not exists (select 1 from public.friend_links where status = 'accepted' and ((a = t.a and b = t.b) or (a = t.b and b = t.a))) then raise exception 'not_friends'; end if;
  if not public._trade_ok(coalesce(p_cards, '{}'::jsonb)) then raise exception 'bad_cards'; end if;
  if coalesce(p_coins, 0) < 0 or coalesce(p_coins, 0) > 9999999 then raise exception 'bad_coins'; end if;
  if coalesce(p_cards, '{}'::jsonb) = '{}'::jsonb and coalesce(p_coins, 0) = 0 then raise exception 'empty'; end if;
  update public.trades set b_cards = coalesce(p_cards, '{}'::jsonb), b_coins = coalesce(p_coins, 0),
         status = 'countered', updated_at = now() where id = p_id;
end $$;

-- accepter : B accepte une proposition telle quelle, ou A accepte la réponse de B
create or replace function public.trade_accept(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); t public.trades; v_an text; v_bn text;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into t from public.trades where id = p_id for update;
  if not found or not ((t.b = v_me and t.status = 'pending') or (t.a = v_me and t.status = 'countered')) then raise exception 'gone'; end if;
  if not exists (select 1 from public.friend_links where status = 'accepted' and ((a = t.a and b = t.b) or (a = t.b and b = t.a))) then raise exception 'not_friends'; end if;
  update public.trades set status = 'accepted', updated_at = now() where id = p_id;
  select pseudo into v_an from public.profiles where user_id = t.a;
  select pseudo into v_bn from public.profiles where user_id = t.b;
  perform public._trade_give(t.a, t.b_cards, t.b_coins, v_bn);
  perform public._trade_give(t.b, t.a_cards, t.a_coins, v_an);
end $$;

-- refuser : B refuse la proposition, ou A refuse la réponse de B (tout est rendu aux deux)
create or replace function public.trade_decline(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); t public.trades;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into t from public.trades where id = p_id for update;
  if not found or not ((t.b = v_me and t.status = 'pending') or (t.a = v_me and t.status = 'countered')) then raise exception 'gone'; end if;
  update public.trades set status = 'declined', updated_at = now() where id = p_id;
  perform public._trade_give(t.a, t.a_cards, t.a_coins, null);
  if t.status = 'countered' then perform public._trade_give(t.b, t.b_cards, t.b_coins, null); end if;
end $$;

-- annuler : A annule sa proposition, ou B retire sa réponse (tout est rendu aux deux)
create or replace function public.trade_cancel(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); t public.trades;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into t from public.trades where id = p_id for update;
  if not found or not ((t.a = v_me and t.status = 'pending') or (t.b = v_me and t.status = 'countered')) then raise exception 'gone'; end if;
  update public.trades set status = 'cancelled', updated_at = now() where id = p_id;
  perform public._trade_give(t.a, t.a_cards, t.a_coins, null);
  if t.status = 'countered' then perform public._trade_give(t.b, t.b_cards, t.b_coins, null); end if;
end $$;

create or replace function public.trade_list()
returns table (id bigint, dir text, pseudo text, avatar int, give_cards jsonb, give_coins int, get_cards jsonb, get_coins int, status text, at timestamptz)
language sql stable security definer set search_path = public as $$
  select t.id,
         case when t.a = auth.uid() then 'out' else 'in' end,
         p.pseudo, p.avatar,
         case when t.a = auth.uid() then t.a_cards else t.b_cards end,
         case when t.a = auth.uid() then t.a_coins else t.b_coins end,
         case when t.a = auth.uid() then t.b_cards else t.a_cards end,
         case when t.a = auth.uid() then t.b_coins else t.a_coins end,
         t.status, t.updated_at
    from public.trades t
    join public.profiles p on p.user_id = case when t.a = auth.uid() then t.b else t.a end
   where (t.a = auth.uid() or t.b = auth.uid())
     and (t.status in ('pending','countered') or t.updated_at > now() - interval '3 days')
   order by (t.status in ('pending','countered')) desc, t.updated_at desc
   limit 60
$$;

revoke execute on function public.trade_counter(bigint, jsonb, int) from public, anon;
grant execute on function public.trade_counter(bigint, jsonb, int) to authenticated;
