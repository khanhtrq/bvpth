import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const apiProc = spawn(process.execPath, [path.join(rootDir, 'server', 'index.mjs')], {
  cwd: rootDir,
  stdio: 'inherit',
});

const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const webProc = spawn(process.execPath, [viteBin, '--port', '5173'], {
  cwd: rootDir,
  stdio: 'inherit',
});

function shutdown() {
  apiProc.kill();
  webProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
apiProc.on('exit', (code) => {
  if (code && code !== 0) {
    console.error(`[dev] SQLite API server exited with code ${code}`);
  }
});
webProc.on('exit', (code) => {
  apiProc.kill();
  process.exit(code ?? 0);
});
