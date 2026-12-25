import { NextResponse } from 'next/server';
import { calculateEstimate } from '@/lib/calculator';
import { estimateRequestSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

/**
 * REST API: POST /api/estimate
 * Accepts workload JSON and returns the full CloudWise cost breakdown,
 * recommendation, elasticity simulation, mixed plan, and break-even analysis.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 },
    );
  }

  const parsed = estimateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const { preferredVmSize, ...workload } = parsed.data;
  const estimate = calculateEstimate(workload, preferredVmSize);

  return NextResponse.json(estimate, { status: 200 });
}
