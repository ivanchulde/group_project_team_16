// Respalda todas las tablas de la BD antes de una carga destructiva.
import { readFileSync, writeFileSync } from 'node:fs';
import { Pool } from '@neondatabase/serverless';
const env = Object.fromEntries(readFileSync('.env.local','utf8')
  .split(/\r?\n/).filter(l=>l.trim()&&!l.trim().startsWith('#')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i).trim(),l.slice(i+1).trim().replace(/^["']|["']$/g,'')];}));
const pool = new Pool({ connectionString: env.DATABASE_URL || env.POSTGRES_URL });
const tables = ['staff_users','facilities','areas','doors','employees','rfid_cards','card_assignments','access_records'];
const out = { created_at: new Date().toISOString(), data: {} };
for (const t of tables) { const r = await pool.query(`select * from ${t}`); out.data[t] = r.rows; }
const file = `db/backup_${new Date().toISOString().slice(0,10)}.json`;
writeFileSync(file, JSON.stringify(out, null, 2));
console.log('Backup:', file);
console.log(Object.fromEntries(Object.entries(out.data).map(([k,v])=>[k,v.length])));
await pool.end();
