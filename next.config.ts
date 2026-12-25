import type { NextConfig } from 'next';
import { execSync } from 'node:child_process';

function resolveCommitSha(): string {
  const envSha =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GIT_COMMIT ||
    process.env.RENDER_GIT_COMMIT ||
    process.env.COMMIT_SHA;
  if (envSha) return envSha.slice(0, 7);

  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'dev';
  }
}

const nextConfig: NextConfig = {
  env: {
    BUILD_COMMIT_SHA: resolveCommitSha(),
  },
};

export default nextConfig;
