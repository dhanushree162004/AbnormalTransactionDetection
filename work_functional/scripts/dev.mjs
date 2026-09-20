import { spawn } from 'node:child_process';
import process from 'node:process';

const py = spawn('.venv/bin/python', ['research_backend/server.py'], { stdio: 'inherit' });
const vite = spawn('npx', ['vite'], { stdio: 'inherit', shell: process.platform === 'win32' });

const stop = () => { try { py.kill('SIGTERM'); } catch { } try { vite.kill('SIGTERM'); } catch { } };
process.on('SIGINT', () => { stop(); process.exit(0); });
process.on('SIGTERM', () => { stop(); process.exit(0); });

py.on('error', (e) => console.error('[research-api] Could not start python3:', e.message));
vite.on('exit', (code) => { stop(); process.exit(code ?? 0); });
