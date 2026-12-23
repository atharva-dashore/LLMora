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

-- The spend and rate-limit tables moved to db/intake.sql, which is approved separately.
