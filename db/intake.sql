-- The two tables behind the AI intake limits. Approved on 2026-12-23.
-- Safe to run more than once. `npm run db:setup` runs this file and nothing else.

-- Worst-case cost is reserved before each LLM call, so parallel requests cannot pass the daily cap.
create table if not exists llm_spend (
  day           date primary key,          -- UTC
  reserved_usd  numeric(10, 6) not null check (reserved_usd >= 0)
);

-- Tries per visitor per hour. Rows older than 24 hours are deleted by the next request.
create table if not exists rate_limits (
  key           text not null,             -- salted hash of the IP address; the salt changes daily
  window_start  timestamptz not null,
  hits          integer not null default 1 check (hits > 0),
  primary key (key, window_start)
);
