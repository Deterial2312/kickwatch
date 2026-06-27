/**
 * JARVIS File Watcher Server
 * Watches E:\Kick for file changes and broadcasts via WebSocket on port 3001
 */

const WebSocket = require('ws');
const path = require('path');
const fs = require('fs');

const PORT = 3001;
const WATCH_PATH = path.join(__dirname, '..');

// Simple recursive file watcher using native fs.watch
const wss = new WebSocket.Server({ port: PORT });
console.log(`[JARVIS] File watcher WebSocket running on ws://localhost:${PORT}`);

function broadcast(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
}

// Track active watchers
const watchers = new Map();

function watchDir(dirPath) {
  if (watchers.has(dirPath)) return;
  try {
    const watcher = fs.watch(dirPath, { recursive: false }, (eventType, filename) => {
      if (!filename) return;
      const fullPath = path.join(dirPath, filename);
      const relPath = path.relative(WATCH_PATH, fullPath).replace(/\\/g, '/');

      // Skip noise
      if (relPath.includes('node_modules') || relPath.includes('.git') ||
          relPath.includes('.next/') || relPath.includes('__pycache__') ||
          relPath.startsWith('.') || filename.startsWith('.')) return;

      // Check if it's a directory and add watcher
      try {
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          watchDir(fullPath);
          return;
        }
      } catch (_) { /* file deleted */ }

      broadcast({
        type: eventType === 'rename' ? 'modified' : 'changed',
        file: relPath,
        time: new Date().toISOString(),
      });
    });
    watchers.set(dirPath, watcher);
  } catch (e) {
    // Skip dirs we can't watch
  }
}

// Walk and watch all dirs
function walkAndWatch(dirPath, depth = 0) {
  if (depth > 6) return;
  watchDir(dirPath);
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (['node_modules', '.git', '.next', '__pycache__', 'dist', '.vercel'].includes(entry.name)) continue;
      walkAndWatch(path.join(dirPath, entry.name), depth + 1);
    }
  } catch (_) {}
}

walkAndWatch(WATCH_PATH);
console.log(`[JARVIS] Watching ${WATCH_PATH}`);

// Also watch for new subdirectories
setInterval(() => {
  walkAndWatch(WATCH_PATH);
}, 10000);

// Broadcast a heartbeat every 30s so the client knows we're alive
setInterval(() => {
  broadcast({ type: 'heartbeat', time: new Date().toISOString() });
}, 30000);

// Send a startup message to newly connected clients
wss.on('connection', (ws) => {
  ws.send(JSON.stringify({
    type: 'connected',
    message: 'JARVIS file watcher online',
    path: WATCH_PATH,
    time: new Date().toISOString(),
  }));
});
