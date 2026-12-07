-- 建议箱云端数据库（Supabase / PostgreSQL）
-- 网页和骰子都只通过下面的函数读写；表本身对外完全关闭（开了 RLS 且没有任何策略）。
-- 投递和查看要「暗号」，处理建议要「骰主令牌」（骰子第一次连上时自动认领）。

create extension if not exists pgcrypto;

create table if not exists sb_conf (
  k text primary key,
  v text not null
);

create table if not exists sb_sugg (
  id bigserial primary key,
  who text not null,                 -- 提交人身份的哈希（QQ 号或网页浏览器 id），匿名时为空
  name text not null default '',     -- 显示名，匿名时为空
  anon boolean not null default false,
  src text not null default 'web',   -- 'qq' / 'web'
  body text not null,
  ts timestamptz not null default now(),
  status text not null default 'open', -- open / done / no
  reply text not null default '',
  seen boolean not null default true,  -- 提交人看过处理结果没有
  day date not null default (now() at time zone 'Asia/Shanghai')::date
);

create table if not exists sb_vote (
  sid bigint not null references sb_sugg(id) on delete cascade,
  who text not null,
  primary key (sid, who)
);

alter table sb_conf enable row level security;
alter table sb_sugg enable row level security;
alter table sb_vote enable row level security;
revoke all on sb_conf, sb_sugg, sb_vote from anon, authenticated;

-- 身份哈希：不在数据库里留 QQ 号原文
create or replace function sb_h(x text) returns text language sql immutable set search_path = public, extensions as $$
  select case when coalesce(x, '') = '' then '' else encode(digest('sb:' || x, 'sha256'), 'hex') end
$$;

create or replace function sb_pass_ok(p text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from sb_conf where k = 'pass' and v = coalesce(p, ''))
$$;

create or replace function sb_admin_ok(t text) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(t, '') <> '' and exists (select 1 from sb_conf where k = 'admin' and v = sb_h(t))
$$;

-- 骰子第一次连上时认领骰主令牌（只能认领一次）
create or replace function sb_claim(t text, pass text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if length(coalesce(t, '')) < 16 then return false; end if;
  if exists (select 1 from sb_conf where k = 'admin') then
    return sb_admin_ok(t);
  end if;
  insert into sb_conf values ('admin', sb_h(t));
  insert into sb_conf values ('pass', coalesce(nullif(pass, ''), '0000')) on conflict (k) do nothing;
  return true;
end $$;

create or replace function sb_set_pass(t text, pass text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not sb_admin_ok(t) or length(coalesce(pass, '')) < 2 or length(pass) > 20 then return false; end if;
  insert into sb_conf values ('pass', pass) on conflict (k) do update set v = excluded.v;
  return true;
end $$;

create or replace function sb_get_pass(t text) returns text language sql stable security definer set search_path = public as $$
  select case when sb_admin_ok(t) then (select v from sb_conf where k = 'pass') else null end
$$;

-- 列表：me 是调用者身份（不返回任何人的身份，只告诉你哪些是你的、你赞过哪些）
create or replace function sb_list(pass text, me text, include_done boolean default true)
returns table (id bigint, name text, anon boolean, src text, body text, ts timestamptz, status text, reply text, votes int, mine boolean, voted boolean)
language plpgsql stable security definer set search_path = public as $$
declare h text := sb_h(me);
begin
  if not sb_pass_ok(pass) then raise exception 'bad pass'; end if;
  return query
    select s.id, s.name, s.anon, s.src, s.body, s.ts, s.status, s.reply,
           (select count(*)::int from sb_vote v where v.sid = s.id),
           (h <> '' and s.who = h),
           exists (select 1 from sb_vote v where v.sid = s.id and v.who = h)
    from sb_sugg s
    where include_done or s.status = 'open'
    order by s.id desc
    limit 300;
end $$;

-- 投递：每个身份每天最多 daily 条
create or replace function sb_submit(pass text, me text, nm text, txt text, is_anon boolean, source text, daily int default 5)
returns bigint language plpgsql security definer set search_path = public as $$
declare h text := sb_h(me); n int; new_id bigint; t text := btrim(coalesce(txt, ''));
begin
  if not sb_pass_ok(pass) then raise exception 'bad pass'; end if;
  if h = '' then raise exception 'no id'; end if;
  if length(t) < 4 then raise exception 'too short'; end if;
  if length(t) > 300 then raise exception 'too long'; end if;
  select count(*) into n from sb_sugg where who = h and day = (now() at time zone 'Asia/Shanghai')::date;
  -- 匿名的也要计数，所以匿名建议单独用 day 记录在 sb_conf 里
  select n + coalesce((select v::int from sb_conf where k = 'anon:' || h || ':' || (now() at time zone 'Asia/Shanghai')::date), 0) into n;
  if n >= greatest(1, least(daily, 20)) then raise exception 'daily limit'; end if;
  if exists (select 1 from sb_sugg where status = 'open' and body = t) then raise exception 'duplicate'; end if;
  if is_anon then
    insert into sb_conf values ('anon:' || h || ':' || (now() at time zone 'Asia/Shanghai')::date, '1')
      on conflict (k) do update set v = (sb_conf.v::int + 1)::text;
  end if;
  insert into sb_sugg (who, name, anon, src, body)
    values (case when is_anon then '' else h end, case when is_anon then '' else left(btrim(coalesce(nm, '')), 20) end,
            coalesce(is_anon, false), case when source = 'qq' then 'qq' else 'web' end, t)
    returning sb_sugg.id into new_id;
  delete from sb_conf where k like 'anon:%' and k not like '%:' || (now() at time zone 'Asia/Shanghai')::date;
  return new_id;
end $$;

-- 附议（再发一次取消）；返回现在的票数，负数表示取消了
create or replace function sb_vote_toggle(pass text, me text, sid bigint) returns int
language plpgsql security definer set search_path = public as $$
declare h text := sb_h(me); s sb_sugg; c int;
begin
  if not sb_pass_ok(pass) then raise exception 'bad pass'; end if;
  if h = '' then raise exception 'no id'; end if;
  select * into s from sb_sugg where id = sid;
  if not found then raise exception 'not found'; end if;
  if s.status <> 'open' then raise exception 'closed'; end if;
  if s.who = h then raise exception 'own'; end if;
  if exists (select 1 from sb_vote where sb_vote.sid = s.id and who = h) then
    delete from sb_vote where sb_vote.sid = s.id and who = h;
    select count(*) into c from sb_vote where sb_vote.sid = s.id;
    return -c - 1;
  end if;
  insert into sb_vote values (s.id, h);
  select count(*) into c from sb_vote where sb_vote.sid = s.id;
  return c;
end $$;

-- 提交人的新结果（取出后标记为已读）
create or replace function sb_inbox(pass text, me text)
returns table (id bigint, body text, status text, reply text)
language plpgsql security definer set search_path = public as $$
declare h text := sb_h(me);
begin
  if not sb_pass_ok(pass) then raise exception 'bad pass'; end if;
  if h = '' then return; end if;
  return query
    with u as (
      update sb_sugg s set seen = true
      where s.who = h and s.seen = false and (s.status <> 'open' or s.reply <> '')
      returning s.id, s.body, s.status, s.reply
    )
    select u.id, u.body, u.status, u.reply from u order by u.id;
end $$;

-- 骰主：采纳 done / 拒绝 no / 只回复 keep；reply 为 null 表示不改回复
create or replace function sb_admin_set(t text, sid bigint, st text, rep text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not sb_admin_ok(t) then raise exception 'not admin'; end if;
  update sb_sugg set
    status = case when st in ('open', 'done', 'no') then st else status end,
    reply = case when rep is null then reply else left(rep, 200) end,
    seen = false
  where id = sid;
  return found;
end $$;

create or replace function sb_admin_del(t text, sid bigint) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not sb_admin_ok(t) then raise exception 'not admin'; end if;
  delete from sb_sugg where id = sid;
  return found;
end $$;

create or replace function sb_admin_clean(t text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not sb_admin_ok(t) then raise exception 'not admin'; end if;
  delete from sb_sugg where status <> 'open';
  get diagnostics n = row_count;
  return n;
end $$;

-- 只有这些函数对外开放
revoke all on function sb_h(text), sb_pass_ok(text), sb_admin_ok(text) from public, anon, authenticated;
grant execute on function sb_claim(text, text), sb_set_pass(text, text), sb_get_pass(text),
  sb_list(text, text, boolean), sb_submit(text, text, text, text, boolean, text, int),
  sb_vote_toggle(text, text, bigint), sb_inbox(text, text),
  sb_admin_set(text, bigint, text, text), sb_admin_del(text, bigint), sb_admin_clean(text)
  to anon;
