import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distServerPath = path.join(__dirname, 'dist', 'server.js');

// In production (or when dist/server.js has been built), launch the bundled ES module:
if (fs.existsSync(distServerPath) && process.env.npm_lifecycle_event !== 'dev') {
  await import(pathToFileURL(distServerPath).href);
} else {
  // In development mode (tsx server.ts):
  await import('./src/server/app.ts');
}
