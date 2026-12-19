import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function getLanIpv4Addresses() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

const apiProc = spawn(process.execPath, [path.join(rootDir, 'server', 'index.mjs')], {
  cwd: rootDir,
  stdio: 'inherit',
});

const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const webProc = spawn(process.execPath, [viteBin, '--host', '0.0.0.0', '--port', '5173'], {
  cwd: rootDir,
  stdio: 'inherit',
});

const lanIps = getLanIpv4Addresses();
console.log('\n==============================================================');
console.log('  EMR NGOAI TRU v4.0 - BENH VIEN PHOI THANH HOA (SQLite)');
console.log('  May nay        : http://localhost:5173/');
if (lanIps.length > 0) {
  for (const ip of lanIps) {
    console.log(`  Mang LAN/Wifi  : http://${ip}:5173/`);
  }
}
console.log('==============================================================\n');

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
