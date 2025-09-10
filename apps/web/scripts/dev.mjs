import { spawn, execSync } from 'node:child_process';

const [port = '5173', host = '0.0.0.0'] = process.argv.slice(2);

// try to free the port; ignore errors if nothing is there
try {
  execSync(`fuser -k ${port}/tcp || (lsof -t -i:${port} | xargs -r kill -9)`, { stdio: 'ignore', shell: true });
} catch {}

const args = ['--host', host, '--port', port, '--strictPort'];
const proc = spawn('vite', args, { stdio: 'inherit', shell: true });
proc.on('exit', code => process.exit(code ?? 0));
