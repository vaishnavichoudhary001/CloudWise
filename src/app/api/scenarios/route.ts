import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { calculateEstimate } from '@/lib/calculator';
import {
  createScenario,
  DatabaseNotConfiguredError,
  listScenarios,
} from '@/lib/db';
import { saveScenarioSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const scenarios = await listScenarios(50);
    return NextResponse.json({ scenarios }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: err.message, code: 'DB_NOT_CONFIGURED', scenarios: [] },
        { status: 503 },
      );
    }
    console.error('GET /api/scenarios error:', err);
    return NextResponse.json(
      { error: 'Failed to load scenarios from database.' },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = saveScenarioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { name, description, workload, preferredVmSize } = parsed.data;
  const estimate = calculateEstimate({ ...workload, name, description }, preferredVmSize);
  const id = crypto.randomBytes(5).toString('hex'); // short shareable ID like a1b2c3d4e5

  try {
    const saved = await createScenario(
      id,
      name,
      description || null,
      { ...workload, name, description },
      estimate,
    );
    return NextResponse.json({ scenario: saved, shareUrl: `/scenario/${saved.id}` }, { status: 201 });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: err.message, code: 'DB_NOT_CONFIGURED' },
        { status: 503 },
      );
    }
    console.error('POST /api/scenarios error:', err);
    return NextResponse.json(
      { error: 'Failed to save scenario to database.' },
      { status: 500 },
    );
  }
}
