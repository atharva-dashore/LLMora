import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/intake/route";
import { extractionJsonSchema } from "@/intake/extraction";
import { askModel, buildRequest, worstCaseUsd } from "@/intake/openrouter";
import { INTAKE_PROMPT } from "@/intake/prompt";
import { redact } from "@/intake/redact";
import { runIntake, type IntakeServices } from "@/intake/service";

const TEXT = "A chat bot on GPT-4o with 40k chats a month.";
const REPLY = JSON.stringify({
  workloads: [
    {
      label: "Bot", modelId: "gpt-4o", task: "chat", quality: null, requests: { amount: 40_000, per: "month" },
      inputLength: null, inputSize: null, outputLength: null, outputSize: null, repeatedPercent: null,
      repeatedPortion: null, canWaitPercent: null, canWaitPortion: null, alreadyCaching: false,
      alreadyBatching: false, guessed: [],
    },
  ],
});

function services(change: Partial<IntakeServices> = {}) {
  return {
    countTry: vi.fn(async () => true),
    reserveSpend: vi.fn(async () => true),
    askModel: vi.fn(async () => REPLY),
    ...change,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("intake", () => {
  it("returns form lines for a good reply", async () => {
    const result = await runIntake(TEXT, services());
    expect(result).toMatchObject({ ok: true, lines: [{ modelId: "gpt-4o", requestsPerMonth: "40,000" }] });
  });

  it("falls back with a reason when the AI is off, fails, times out or returns invalid data", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const reason = async (s: IntakeServices | null) => {
      const result = await runIntake(TEXT, s);
      return result.ok ? "ok" : result.reason;
    };
    expect(await reason(null)).toBe("off");
    expect(await reason(services({ askModel: async () => "not json" }))).toBe("failed");
    expect(await reason(services({ askModel: async () => Promise.reject(new DOMException("", "TimeoutError")) }))).toBe("failed");
    expect(await reason(services({ askModel: async () => '{"workloads":[]}' }))).toBe("nothing-found");
  });

  it("never calls the LLM past a limit, or when a limit can't be checked", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const blocked = [
      services({ countTry: async () => false }),
      services({ reserveSpend: async () => false }),
      services({ countTry: async () => Promise.reject(new Error("database down")) }),
      services({ reserveSpend: async () => Promise.reject(new Error("database down")) }),
    ];
    for (const s of blocked) {
      expect((await runIntake(TEXT, s)).ok).toBe(false);
      expect(s.askModel).not.toHaveBeenCalled();
    }
  });

  it("rejects descriptions that are too short, too long or not text, before counting them", async () => {
    for (const input of ["hi", "x".repeat(2_001), 42, null, undefined]) {
      const s = services();
      expect(await runIntake(input, s)).toEqual({ ok: false, reason: "invalid" });
      expect(s.countTry).not.toHaveBeenCalled();
    }
  });

  it("sends only redacted text and never logs the description", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const s = services({ askModel: vi.fn(async () => Promise.reject(new SyntaxError("Unexpected token in secret text"))) });
    await runIntake(`${TEXT} Ask jane@acme.com`, s);
    expect(s.askModel).toHaveBeenCalledWith(`${TEXT} Ask [email]`);
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/secret text|chat bot/);
  });
});

describe("what leaves the server", () => {
  it("removes emails, links, keys and long numbers, but keeps workload details", () => {
    expect(redact("Mail a.b+c@acme.co.uk or call +91 98765 43210, see https://acme.com/x?k=1")).toBe(
      "Mail [email] or call [number], see [link]",
    );
    expect(redact("key sk-or-v1-abcdef0123456789abcdef")).toBe("key [secret]");
    const useful = "claude-haiku-4-5-20251001, 10,000,000,000 tokens, 200k tickets, 1.5m calls, 3000 in / 400 out";
    expect(redact(useful)).toBe(useful);
  });

  it("only allows providers that keep no data, within a fixed price", () => {
    expect(buildRequest(TEXT).provider).toEqual({
      zdr: true, data_collection: "deny", require_parameters: true, max_price: { prompt: 0.2, completion: 1 },
    });
    expect(buildRequest(TEXT, ["some/free-model"])).toMatchObject({ models: ["some/free-model"], provider: { zdr: true } });
    // Even the longest description, in characters that take the most bytes, costs under two cents.
    expect(worstCaseUsd("\u{1F600}".repeat(1_000))).toBeLessThan(0.02);
  });

  it("treats API errors and cut-off replies as failures", async () => {
    const respond = (body: unknown, status = 200) => async () => Response.json(body, { status });
    const ask = (body: unknown, status?: number) => askModel(TEXT, "key", undefined, respond(body, status));
    expect(await ask({ choices: [{ finish_reason: "stop", message: { content: "{}" } }] })).toBe("{}");
    await expect(ask({ error: { code: 429 } }, 429)).rejects.toThrow("429");
    await expect(ask({ error: { code: 502, message: "x" } })).rejects.toThrow();
    await expect(ask({ choices: [{ finish_reason: "length", message: { content: "{" } }] })).rejects.toThrow("ended early");
  });

  it("documents the exact prompt and schema in PROMPTS.md", () => {
    const doc = readFileSync("PROMPTS.md", "utf8").replaceAll("\r\n", "\n");
    expect(doc).toContain(INTAKE_PROMPT);
    expect(doc).toContain(JSON.stringify(extractionJsonSchema, null, 2));
  });
});

describe("POST /api/intake", () => {
  const post = (body: string, type = "application/json") =>
    POST(new Request("http://localhost/api/intake", { method: "POST", body, headers: { "Content-Type": type } }));

  it("answers with a clear reason when the AI is not set up", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "");
    const response = await post(JSON.stringify({ description: TEXT }));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false, reason: "off" });
  });

  it("stays off without a database, because the spend cap would not work", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "key");
    vi.stubEnv("RATE_LIMIT_SECRET", "secret");
    vi.stubEnv("DATABASE_URL", "");
    expect((await post(JSON.stringify({ description: TEXT }))).status).toBe(503);
  });

  it("rejects bodies that are not JSON", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "key");
    vi.stubEnv("RATE_LIMIT_SECRET", "secret");
    vi.stubEnv("DATABASE_URL", "postgresql://user:password@localhost/none");
    expect((await post("{broken")).status).toBe(400);
    expect((await post(JSON.stringify({ description: TEXT }), "text/plain")).status).toBe(400);
  });
});
