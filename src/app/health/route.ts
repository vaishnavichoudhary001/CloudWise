import { NextResponse } from 'next/server';
import { PROBLEM_META } from '@/config/cloudwise';

export const dynamic = 'force-dynamic';

/**
 * Mandatory health check endpoint (Problem 2 Page 2).
 * Evaluators verify that the deployed app is live and built from the student's repo.
 * Format: { "roll_no": "2300320100147", "problem": 2, "commit": "a1b2c3d" }
 */
export async function GET() {
  const rollNo = process.env.ROLL_NO?.trim() || PROBLEM_META.defaultRollNo;
  const commit = (
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.RENDER_GIT_COMMIT ||
    process.env.GIT_COMMIT ||
    process.env.COMMIT_SHA ||
    process.env.BUILD_COMMIT_SHA ||
    'dev'
  ).slice(0, 7);

  return NextResponse.json(
    {
      roll_no: rollNo,
      problem: PROBLEM_META.problemNumber,
      commit,
    },
    { status: 200 },
  );
}
