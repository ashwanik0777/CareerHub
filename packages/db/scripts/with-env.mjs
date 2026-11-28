#!/usr/bin/env node
/**
 * Runs a command with the repo-root .env loaded, so the Prisma CLI (which
 * otherwise only looks for a .env next to this package) uses the same single
 * env file as the apps.
 *
 * Usage (from package.json scripts): node scripts/with-env.mjs prisma db push
 */
import '../../config/load-env.cjs';
import { spawnSync } from 'node:child_process';

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error('Usage: node scripts/with-env.mjs <command> [...args]');
  process.exit(1);
}

const result = spawnSync(command, args, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
