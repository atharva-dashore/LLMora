-- Reports and leads. Approved on 2026-12-24. The reasons are in ARCHITECTURE.md.
-- Safe to run more than once. `npm run db:setup` creates the llmora_app account first, then runs this.

-- Public. Anyone with the link can read a report, so it holds nothing personal:
-- no email, no company, no line names and no plain-English description.
create table if not exists reports (
  id              text primary key check (length(id) = 22),   -- 128 random bits, made by the server
  format_version  smallint not null,                          -- lets old reports keep working when the format changes
  workload        jsonb not null check (pg_column_size(workload) < 20000),
  result          jsonb not null check (pg_column_size(result) < 200000),  -- recalculated by the server
  created_at      timestamptz not null default now()
);

-- Private. Deleted after 12 months, or earlier through the link in the email.
create table if not exists leads (
  id             bigint generated always as identity primary key,
  report_id      text not null references reports (id) on delete cascade,
  kind           text not null check (kind in ('report', 'price_alert', 'call')),
  email          text not null check (email = lower(email) and length(email) <= 254),
  company        text check (length(company) <= 100),
  role           text check (length(role) <= 100),
  spend_band     text check (spend_band in ('under-1k', '1k-10k', '10k-50k', 'over-50k')),
  contact_ok_at  timestamptz,        -- when they ticked "Meterline may contact me". Empty means no
  created_at     timestamptz not null default now(),
  unique (report_id, email, kind)
);
create index if not exists leads_created_at on leads (created_at);

-- The website's own account. It can save a lead but can't read emails or company names back,
-- so a leaked website connection string does not expose them.
grant usage on schema public to llmora_app;
grant select, insert on reports to llmora_app;
grant insert, delete on leads to llmora_app;
grant select (id, created_at) on leads to llmora_app;   -- needed to delete by id or by age
grant select, insert, update on llm_spend to llmora_app;
grant select, insert, update, delete on rate_limits to llmora_app;
