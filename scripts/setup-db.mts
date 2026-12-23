import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

/** Creates the intake tables. Reports and leads (db/schema.sql) are deliberately not included. */
const url = process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL in .env.local first.");

const sql = neon(url);
const statements = readFileSync("db/intake.sql", "utf8")
  .replace(/--.*$/gm, "")
  .split(";")
  .map((statement) => statement.trim())
  .filter(Boolean);

for (const statement of statements) await sql.query(statement);
console.log(`Done: ${statements.length} tables are ready.`);
