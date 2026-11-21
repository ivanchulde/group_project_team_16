// Prints row counts for the seeded RFID 911 tables.
import { readFileSync } from "node:fs";
import { Pool } from "@neondatabase/serverless";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.trim().startsWith("#"))
    .map((line) => {
      const separator = line.indexOf("=");
      return [
        line.slice(0, separator).trim(),
        line
          .slice(separator + 1)
          .trim()
          .replace(/^["']|["']$/g, ""),
      ];
    }),
);

const pool = new Pool({
  connectionString: env.DATABASE_URL || env.POSTGRES_URL,
});

const { rows } = await pool.query(`
  select
    (select count(*) from staff_users) as staff,
    (select count(*) from facilities) as facilities,
    (select count(*) from doors) as doors,
    (select count(*) from employees) as employees,
    (select count(*) from rfid_cards) as cards,
    (select count(*) from card_assignments) as assignments,
    (select count(*) from access_records) as logs
`);
console.log("Row counts:", rows[0]);

const { rows: outcomes } = await pool.query(
  "select outcome, count(*)::int as total from access_records group by outcome order by outcome",
);
console.log("Outcomes:", outcomes);

await pool.end();
