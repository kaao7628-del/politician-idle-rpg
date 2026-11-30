-- ============================================================================
-- 《정치인 키우기: 여의도 무한대전》
-- 지인 5인 전용 Supabase 실시간 서열 랭킹 & 원내대표 결투장(10v10 비동기 PvP)
-- Supabase Dashboard > SQL Editor 에 그대로 붙여넣고 Run 하세요.
-- ============================================================================

create table if not exists public.politician_rankings (
  player_id text primary key,
  nickname text not null,
  room_code text not null default 'yeouido777',
  max_stage integer not null default 1,
  tower_floor integer not null default 1,
  combat_power numeric not null default 1000,
  arena_score integer not null default 1000,
  wins integer not null default 0,
  losses integer not null default 0,
  deck_snapshot jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_politician_rankings_room_stage
  on public.politician_rankings (room_code, max_stage desc, combat_power desc);

create index if not exists idx_politician_rankings_room_arena
  on public.politician_rankings (room_code, arena_score desc);

-- 지인 프라이빗 방(room_code) 기반 조회/업서트 허용 (RLS)
alter table public.politician_rankings enable row level security;

drop policy if exists "Allow room read" on public.politician_rankings;
create policy "Allow room read"
  on public.politician_rankings
  for select
  using (true);

drop policy if exists "Allow room upsert" on public.politician_rankings;
create policy "Allow room upsert"
  on public.politician_rankings
  for insert
  with check (true);

drop policy if exists "Allow room update" on public.politician_rankings;
create policy "Allow room update"
  on public.politician_rankings
  for update
  using (true)
  with check (true);

-- 결투장 경기 로그 (최근 승패 기록)
create table if not exists public.politician_pvp_logs (
  id bigint generated always as identity primary key,
  room_code text not null default 'yeouido777',
  attacker_id text not null,
  attacker_name text not null,
  defender_id text not null,
  defender_name text not null,
  attacker_won boolean not null,
  score_delta integer not null default 25,
  created_at timestamptz not null default now()
);

alter table public.politician_pvp_logs enable row level security;

drop policy if exists "Allow pvp log read" on public.politician_pvp_logs;
create policy "Allow pvp log read"
  on public.politician_pvp_logs
  for select
  using (true);

drop policy if exists "Allow pvp log insert" on public.politician_pvp_logs;
create policy "Allow pvp log insert"
  on public.politician_pvp_logs
  for insert
  with check (true);
