#!/usr/bin/env node
/**
 * Reviewed Prisma migration runner for Render/CI.
 *
 * - Empty database: applies every reviewed migration with `prisma migrate deploy`.
 * - Existing database created before migrations (legacy `prisma db push`):
 *   marks the reviewed baseline as already applied, then deploys any newer
 *   migrations. Never runs `prisma db push` or `--accept-data-loss`.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(__dirname, '..');
const prismaCli = path.join(serverDir, 'node_modules', 'prisma', 'build', 'index.js');
const schemaPath = 'prisma/schema.prisma';
const BASELINE = '20261219000000_postgres_baseline';

function loadDotEnv() {
  if (process.env.DATABASE_URL?.trim()) return;
  const envPath = path.join(serverDir, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!match || process.env[match[1]] !== undefined) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

function runPrisma(args) {
  if (!fs.existsSync(prismaCli)) {
    throw new Error(`Prisma CLI not found at ${prismaCli}. Run npm install first.`);
  }
  const result = spawnSync(process.execPath, [prismaCli, ...args], {
    cwd: serverDir,
    env: process.env,
    stdio: 'inherit',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

async function needsBaseline(databaseUrl) {
  const needsSsl = /([?&]sslmode=require\b)/i.test(databaseUrl) || /\.render\.com[:/]/i.test(databaseUrl);
  const client = new pg.Client({
    connectionString: databaseUrl,
    ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
  await client.connect();
  try {
    const tables = await client.query(
      `SELECT to_regclass('public."User"') AS "userTable",
              to_regclass('public."_prisma_migrations"') AS "migrationTable"`
    );
    const userTable = tables.rows[0]?.userTable;
    const migrationTable = tables.rows[0]?.migrationTable;
    if (!userTable) return false;
    if (!migrationTable) return true;
    const applied = await client.query(
      `SELECT 1 FROM "_prisma_migrations"
       WHERE migration_name = $1 AND finished_at IS NOT NULL AND rolled_back_at IS NULL
       LIMIT 1`,
      [BASELINE]
    );
    return applied.rowCount === 0;
  } finally {
    await client.end();
  }
}

async function main() {
  loadDotEnv();
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is empty or missing. Set it before deploying the database.');
  }

  if (await needsBaseline(databaseUrl)) {
    console.log(`[db-deploy] Existing database detected; baselining ${BASELINE} without dropping data.`);
    runPrisma(['migrate', 'resolve', '--applied', BASELINE, '--schema', schemaPath]);
  }

  console.log('[db-deploy] Applying reviewed Prisma migrations...');
  runPrisma(['migrate', 'deploy', '--schema', schemaPath]);
}

main().catch((error) => {
  console.error('[db-deploy] Failed:', error?.message || error);
  process.exit(1);
});
