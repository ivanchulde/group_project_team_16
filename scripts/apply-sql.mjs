// Applies a .sql file to the Neon database configured in .env.local.
// Usage: node scripts/apply-sql.mjs db/schema.sql
import { readFileSync } from "node:fs";
import { Pool } from "@neondatabase/serverless";

function loadEnv(path) {
  return Object.fromEntries(
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .filter((line) => line.trim() && !line.trim().startsWith("#"))
      .map((line) => {
        const separator = line.indexOf("=");
        const key = line.slice(0, separator).trim();
        const value = line
          .slice(separator + 1)
          .trim()
          .replace(/^["']|["']$/g, "");
        return [key, value];
      }),
  );
}

const env = loadEnv(".env.local");
const connectionString = env.DATABASE_URL || env.POSTGRES_URL;

if (!connectionString) {
  console.error("Missing DATABASE_URL (or POSTGRES_URL) in .env.local");
  process.exit(1);
}

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/apply-sql.mjs <file.sql>");
  process.exit(1);
}

try {
  const sqlText = readFileSync(file, "utf8");
  const pool = new Pool({ connectionString });
  await pool.query(sqlText);
  await pool.end();
  console.log(`Applied ${file}`);
} catch (error) {
  console.error(`Failed to apply ${file}:`, error);
  process.exitCode = 1;
}
