// One-off migration runner: node scripts/migrate.mjs <file.sql>  (needs DB_PASSWORD env)
import { readFileSync } from 'fs';
import pg from 'pg';

const file = process.argv[2];
if (!file) { console.error('usage: node scripts/migrate.mjs <file.sql>'); process.exit(1); }
const pw = process.env.DB_PASSWORD;
if (!pw) { console.error('DB_PASSWORD missing'); process.exit(1); }
const sql = readFileSync(file, 'utf8');
const ref = 'ddcrcjsjszkbcdyjglrg';
const regions = ['ap-south-1','ap-southeast-1','us-east-1','eu-central-1','ap-northeast-1','us-west-1','eu-west-1','ap-southeast-2','sa-east-1','us-east-2','eu-west-2','ap-northeast-2','ca-central-1','eu-west-3','us-west-2','eu-north-1','ap-east-1','me-south-1','af-south-1','ap-south-2','ap-southeast-3','ap-northeast-3','eu-central-2','eu-south-1','eu-south-2','me-central-1','il-central-1'];

for (const region of regions) {
  const client = new pg.Client({
    host: `aws-0-${region}.pooler.supabase.com`,
    port: 5432,
    user: `postgres.${ref}`,
    password: pw,
    database: 'postgres',
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 8000,
  });
  try {
    await client.connect();
    console.log(`Connected via ${region}`);
    await client.query(sql);
    console.log('MIGRATION OK:', file);
    await client.end();
    process.exit(0);
  } catch (e) {
    try { await client.end(); } catch {}
    const msg = e.message || '';
    if (/password|authentication/i.test(msg)) { console.error('AUTH FAILED: ' + msg); process.exit(2); }
    if (/not found/i.test(msg)) continue;
    console.error(`${region}: ${msg}`);
  }
}
console.error('No working region found');
process.exit(3);
