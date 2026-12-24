import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { reserveSpend } from "@/intake/spend";
import type { Query } from "@/server/database";
import { countTry, visitorKey } from "@/server/rateLimit";

// A real Postgres running inside the test, so the SQL itself is tested.
const database = new PGlite();
const query: Query = async (sql, params) => (await database.query<Record<string, unknown>>(sql, params)).rows;

beforeAll(async () => {
  await database.exec(readFileSync("db/intake.sql", "utf8"));
});
beforeEach(async () => {
  await database.exec("truncate llm_spend, rate_limits");
});

describe("daily spend cap", () => {
  it("allows calls up to the cap and refuses the one that would pass it", async () => {
    expect(await reserveSpend(query, 1.5)).toBe(true);
    expect(await reserveSpend(query, 1.5)).toBe(true);
    expect(await reserveSpend(query, 0.01)).toBe(false);
    expect(await query("select reserved_usd::float as usd from llm_spend", [])).toEqual([{ usd: 3 }]);
  });

  it("never passes the cap when many requests arrive together", async () => {
    const results = await Promise.all(Array.from({ length: 50 }, () => reserveSpend(query, 0.1)));
    expect(results.filter(Boolean)).toHaveLength(30);
  });

  it("refuses a first call that is larger than the cap, or not a real amount", async () => {
    for (const usd of [3.01, 0, -1, NaN]) expect(await reserveSpend(query, usd), String(usd)).toBe(false);
  });
});

describe("rate limit", () => {
  it("allows five tries an hour per visitor, without affecting others", async () => {
    const tries = [];
    for (let i = 0; i < 6; i++) tries.push(await countTry(query, "visitor-a", 5));
    expect(tries).toEqual([true, true, true, true, true, false]);
    expect(await countTry(query, "visitor-b", 5)).toBe(true);
  });

  it("deletes rows older than 24 hours", async () => {
    await query("insert into rate_limits (key, window_start) values ('old', now() - interval '25 hours')", []);
    await countTry(query, "visitor-a", 5);
    expect(await query("select key from rate_limits", [])).toEqual([{ key: "visitor-a" }]);
  });

  it("stores a hash that hides the address and changes every day", () => {
    const monday = new Date("2026-12-21T10:00:00Z");
    const key = visitorKey("intake", "203.0.113.7", "secret", monday);
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    expect(visitorKey("intake", "203.0.113.7", "secret", new Date("2026-12-22T10:00:00Z"))).not.toBe(key);
    expect(visitorKey("intake", "203.0.113.8", "secret", monday)).not.toBe(key);
  });

  it("counts one IPv6 network as one visitor", () => {
    const now = new Date("2026-12-21T10:00:00Z");
    const key = (ip: string) => visitorKey("intake", ip, "secret", now);
    expect(key("2001:db8:1:2::1")).toBe(key("2001:0db8:1:2:aaaa:bbbb:cccc:dddd"));
    expect(key("2001:db8:1:3::1")).not.toBe(key("2001:db8:1:2::1"));
    expect(key("::ffff:203.0.113.7")).toBe(key("203.0.113.7"));
  });
});
