/**
 * Loads the repository's ONE environment file — `<repo root>/.env` — into
 * process.env. Every app, script and CLI wrapper requires this file instead of
 * keeping its own copy of .env.
 *
 * - Variables already present in the environment always win (Node's loader
 *   never overwrites), so values injected by the shell, CI or Docker take
 *   precedence over the file.
 * - A missing file is fine: CI and Docker provide env directly.
 */
const fs = require('fs');
const path = require('path');

const ROOT_ENV_PATH = path.resolve(__dirname, '..', '..', '.env');

if (fs.existsSync(ROOT_ENV_PATH)) {
  if (typeof process.loadEnvFile !== 'function') {
    throw new Error(`Node.js >= 20.12 is required to load ${ROOT_ENV_PATH} (found ${process.version}).`);
  }
  process.loadEnvFile(ROOT_ENV_PATH);
}

module.exports = { ROOT_ENV_PATH };
