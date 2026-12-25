import { Pool } from 'pg';
import type { EstimateResult, SavedScenario, WorkloadInput } from './types';

declare global {
  // eslint-disable-next-line no-var
  var __cloudwisePgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __cloudwiseSchemaReady: Promise<void> | undefined;
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      'DATABASE_URL is not configured. Set a free Neon or Supabase Postgres connection string in your environment variables to save and share scenarios.',
    );
    this.name = 'DatabaseNotConfiguredError';
  }
}

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new DatabaseNotConfiguredError();
  }

  if (!global.__cloudwisePgPool) {
    global.__cloudwisePgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
      ssl:
        connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
          ? undefined
          : { rejectUnauthorized: false },
    });
  }

  return global.__cloudwisePgPool;
}

async function ensureSchema(pool: Pool): Promise<void> {
  if (!global.__cloudwiseSchemaReady) {
    global.__cloudwiseSchemaReady = pool
      .query(`
        CREATE TABLE IF NOT EXISTS scenarios (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT,
          workload JSONB NOT NULL,
          estimate JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_scenarios_created_at ON scenarios (created_at DESC);
      `)
      .then(() => undefined)
      .catch((err) => {
        global.__cloudwiseSchemaReady = undefined;
        throw err;
      });
  }

  await global.__cloudwiseSchemaReady;
}

function mapRow(row: {
  id: string;
  name: string;
  description: string | null;
  workload: WorkloadInput;
  estimate: EstimateResult;
  created_at: Date | string;
}): SavedScenario {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    workload: row.workload,
    estimate: row.estimate,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export async function createScenario(
  id: string,
  name: string,
  description: string | null,
  workload: WorkloadInput,
  estimate: EstimateResult,
): Promise<SavedScenario> {
  const pool = getPool();
  await ensureSchema(pool);

  const result = await pool.query(
    `
      INSERT INTO scenarios (id, name, description, workload, estimate)
      VALUES ($1, $2, $3, $4::jsonb, $5::jsonb)
      RETURNING id, name, description, workload, estimate, created_at
    `,
    [id, name, description, JSON.stringify(workload), JSON.stringify(estimate)],
  );

  return mapRow(result.rows[0]);
}

export async function listScenarios(limit = 50): Promise<SavedScenario[]> {
  const pool = getPool();
  await ensureSchema(pool);

  const result = await pool.query(
    `
      SELECT id, name, description, workload, estimate, created_at
      FROM scenarios
      ORDER BY created_at DESC
      LIMIT $1
    `,
    [limit],
  );

  return result.rows.map(mapRow);
}

export async function getScenarioById(id: string): Promise<SavedScenario | null> {
  const pool = getPool();
  await ensureSchema(pool);

  const result = await pool.query(
    `
      SELECT id, name, description, workload, estimate, created_at
      FROM scenarios
      WHERE id = $1
      LIMIT 1
    `,
    [id],
  );

  if (result.rows.length === 0) return null;
  return mapRow(result.rows[0]);
}

export async function deleteScenarioById(id: string): Promise<boolean> {
  const pool = getPool();
  await ensureSchema(pool);

  const result = await pool.query(`DELETE FROM scenarios WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
}
