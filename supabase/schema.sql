-- ============================================================================
-- 동아리랑 — 표 만들기 + 보안 규칙
-- Supabase 대시보드의 SQL Editor에 이 파일 내용을 통째로 붙여 넣고 한 번 실행합니다.
-- (seed.sql보다 먼저 실행해야 합니다.)
-- ============================================================================

-- 동아리 표 -------------------------------------------------------------------
create table public.clubs (
  id            bigint generated always as identity primary key, -- 자동 증가 번호
  name          text not null,                                   -- 이름
  division      text not null check (division in (
                  '개인스포츠레저', '팀스포츠레저', '공연예술',
                  '창작예술', '종교봉사', '학술응용')),           -- 분과 (6개 중 하나)
  activity      text not null,                                   -- 활동
  club_type     text not null check (club_type in ('중앙동아리', '준동아리')),
  summary       text,                                            -- 한 줄 소개
  description   text,                                            -- 상세 소개
  recruit_start date,                                            -- 모집 시작일
  recruit_end   date,                                            -- 모집 종료일
  contact       text,                                            -- 연락처
  instagram     text,                                            -- 인스타 주소 또는 아이디
  created_at    timestamptz not null default now()
);

-- 일정 표 ---------------------------------------------------------------------
create table public.events (
  id          bigint generated always as identity primary key,   -- 자동 증가 번호
  title       text not null,                                     -- 제목
  event_date  date not null,                                     -- 날짜
  event_type  text not null,                                     -- 종류 (모집, 행사, 회의 등)
  description text,                                              -- 설명
  is_sample   boolean not null default false,                    -- 예시 일정이면 true
  created_at  timestamptz not null default now()
);

-- 보안 규칙 (RLS: 행 수준 보안) ------------------------------------------------
-- RLS를 켜면 "허용한다"고 적은 것만 가능해집니다.
-- 아래에는 읽기(select)만 허용했으므로, 사이트 방문자는 읽기만 할 수 있고
-- 쓰기·수정·삭제는 할 수 없습니다. (대시보드에서 직접 고치는 것은 가능합니다.)
alter table public.clubs  enable row level security;
alter table public.events enable row level security;

-- 공개용 키로 접속한 사람(anon)과 로그인한 사람(authenticated)에게 읽기 권한만 줍니다.
revoke all on public.clubs,  public.events from anon, authenticated;
grant select on public.clubs,  public.events to anon, authenticated;

create policy "누구나 동아리 읽기"
  on public.clubs
  for select
  to anon, authenticated
  using (true);

create policy "누구나 일정 읽기"
  on public.events
  for select
  to anon, authenticated
  using (true);
