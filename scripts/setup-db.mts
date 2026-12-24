import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

/**
 * Creates the tables and the website's limited database account. Safe to run again.
 * The owner's connection string moves to DATABASE_OWNER_URL, which only this script uses.
 */
const ENV_FILE = ".env.local";
const APP_ACCOUNT = "llmora_app";

const { DATABASE_URL, DATABASE_OWNER_URL } = process.env;
const ownerUrl = DATABASE_OWNER_URL || DATABASE_URL;
if (!ownerUrl) throw new Error(`Set DATABASE_URL in ${ENV_FILE} first.`);
if (new URL(ownerUrl).username === APP_ACCOUNT) throw new Error("DATABASE_OWNER_URL must be the owner's connection string.");
const sql = neon(ownerUrl);

const needsAccount = !DATABASE_URL || new URL(DATABASE_URL).username !== APP_ACCOUNT;
if (needsAccount) {
  const password = randomBytes(32).toString("base64url");
  const existing = await sql.query("select 1 from pg_roles where rolname = $1", [APP_ACCOUNT]);
  // Accounts can't take query parameters. The password holds only letters, digits, - and _.
  await sql.query(`${existing.length > 0 ? "alter" : "create"} role ${APP_ACCOUNT} login password '${password}'`);

  const appUrl = new URL(ownerUrl);
  appUrl.username = APP_ACCOUNT;
  appUrl.password = password;
  const kept = readFileSync(ENV_FILE, "utf8")
    .split(/\r?\n/)
    .filter((line) => !/^DATABASE_(OWNER_)?URL=/.test(line))
    .join("\n")
    .trimEnd();
  writeFileSync(ENV_FILE, `${kept}\nDATABASE_URL="${appUrl}"\nDATABASE_OWNER_URL="${ownerUrl}"\n`);
}

for (const file of ["db/intake.sql", "db/schema.sql"]) {
  const statements = readFileSync(file, "utf8").replace(/--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean);
  for (const statement of statements) await sql.query(statement);
}
console.log(`Done.${needsAccount ? ` ${ENV_FILE} now uses the limited account.` : ""}`);
