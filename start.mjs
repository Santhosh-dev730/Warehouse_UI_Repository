import { spawn } from 'node:child_process';

const host = process.env.HOST || '127.0.0.1';
const port = process.env.PORT || '5173';

const child = spawn('npx', ['vite', '--host', host, '--port', port], {
  stdio: 'inherit',
  shell: true,
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
