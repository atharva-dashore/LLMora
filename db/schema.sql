-- PROPOSED on Day 1. Not applied to any database yet; to be confirmed before Day 3.
-- Reports and leads are separate so the public report page never reads personal data.

create table reports (
  id          text primary key,            -- random, unguessable; used in /r/[id]
  workload    jsonb not null,              -- validated input lines
  result      jsonb not null,              -- engine output, including the prices used that day
  created_at  timestamptz not null default now()
);

create table leads (
  id          bigint generated always as identity primary key,
  report_id   text references reports (id) on delete set null,
  kind        text not null check (kind in ('report', 'price_alert', 'call')),
  email       text not null,
  company     text,
  role        text,
  spend_band  text,
  created_at  timestamptz not null default now(),
  unique (report_id, email, kind)
);

-- Spend is reserved before each LLM call, so parallel requests cannot pass the daily cap.
create table llm_spend (
  day           date primary key,
  reserved_usd  numeric(10, 6) not null default 0
);

create table rate_limits (
  key           text not null,             -- salted hash of the IP plus the endpoint name
  window_start  timestamptz not null,
  hits          integer not null default 1,
  primary key (key, window_start)
);
