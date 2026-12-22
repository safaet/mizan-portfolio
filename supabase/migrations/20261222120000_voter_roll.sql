-- Voter roll for ১০ নং ঘোপাল ইউনিয়ন: 25,766 records from the Election
-- Commission's final list, loaded by scripts/import-voter-data.mjs.
--
-- SECURITY. This table holds the names, both parents' names, dates of birth,
-- occupations and addresses of ~25,000 private individuals, and this Supabase
-- project has a public anon key. RLS is enabled with NO policies, so PostgREST
-- returns nothing to anon or authenticated callers; only service_role, which
-- bypasses RLS, can read it. Do not add a policy here without a very good
-- reason, and never one that grants anon.

create extension if not exists pg_trgm;

-- ---------------------------------------------------------------- voters ---

create table if not exists public.voters (
  id          bigint generated always as identity primary key,
  ward        smallint not null check (ward between 1 and 99),
  gender      smallint not null check (gender in (0, 1)),  -- 0 পুরুষ, 1 মহিলা
  serial      integer  not null,                           -- within ward+gender
  name        text     not null,
  voter_no    text     not null,
  father      text,
  mother      text,
  occupation  text,
  birth_date  date,
  house       text,                                        -- বাড়ি, first line of the address
  village     text,
  page        integer,                                     -- page in the printed PDF
  constraint voters_ward_gender_serial_key unique (ward, gender, serial)
);

create index if not exists voters_ward_idx       on public.voters (ward);
create index if not exists voters_voter_no_idx   on public.voters (voter_no);
create index if not exists voters_occupation_idx on public.voters (ward, occupation);
-- trigram indexes so a future server-side search stays fast on Bengali text
create index if not exists voters_name_trgm      on public.voters using gin (name gin_trgm_ops);
create index if not exists voters_house_trgm     on public.voters using gin (house gin_trgm_ops);

-- ------------------------------------------------------- removed / moved ---

create table if not exists public.voter_removals (
  id      bigint generated always as identity primary key,
  ward    smallint not null,
  gender  text     not null,
  serial  integer  not null,
  note    text     not null,   -- as printed, e.g. মাইগ্রেট হয়েছে
  page    integer,
  constraint voter_removals_ward_gender_serial_key unique (ward, gender, serial)
);

create index if not exists voter_removals_ward_idx on public.voter_removals (ward);

-- ------------------------------------------------------------------ meta ---

-- Ward summaries, occupation and village vocabularies, totals and the list's
-- publication date: one row, kept as jsonb because it is read whole and never
-- queried into.
create table if not exists public.voter_meta (
  id         text primary key default 'current' check (id = 'current'),
  payload    jsonb not null,
  updated_at timestamptz not null default now()
);

-- -------------------------------------------------------------------- RLS ---

alter table public.voters         enable row level security;
alter table public.voter_removals enable row level security;
alter table public.voter_meta     enable row level security;

-- Belt and braces: even with RLS on, do not leave table privileges lying around
-- for the public roles.
revoke all on public.voters         from anon, authenticated;
revoke all on public.voter_removals from anon, authenticated;
revoke all on public.voter_meta     from anon, authenticated;
