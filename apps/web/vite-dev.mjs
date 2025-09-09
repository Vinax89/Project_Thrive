#!/usr/bin/env node
import { spawn } from 'node:child_process';

// Accept both "—flags" (rare here) AND bare args like "9002 0.0.0.0"
const extras = process.argv.slice(2);
for (let i = 0; i < extras.length; i++) {
  const a = extras[i];
  if (a === '--port' && extras[i + 1]) process.env.npm_config_port = extras[++i];
  else if (a === '--hostname' && extras[i + 1]) process.env.npm_config_hostname = extras[++i];
  else if (/^\d+$/.test(a)) process.env.npm_config_port = a;                  // "9002"
  else if (/^\d+\.\d+\.\d+\.\d+$/.test(a) || a === '0.0.0.0') process.env.npm_config_hostname = a; // "0.0.0.0"
}

const child = spawn('vite', [], { stdio: 'inherit', shell: true, env: process.env });
child.on('exit', code => process.exit(code ?? 0));
