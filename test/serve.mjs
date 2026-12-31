// Lokale testserver: serveert dist/ en een MQTT-broker op /mqtt (zelfde poort).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { WebSocketServer, createWebSocketStream } from 'ws';
import Aedes from 'aedes';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };

export async function startServer(port = 8080, root = 'dist') {
  const aedes = await (Aedes.createBroker ? Aedes.createBroker() : new Aedes());
  const server = createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = normalize(join(root, p));
    if (!file.startsWith(normalize(root))) { res.writeHead(403); return res.end(); }
    try {
      const data = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
      res.end(data);
    } catch { res.writeHead(404); res.end('niet gevonden'); }
  });
  const wss = new WebSocketServer({ server, path: '/mqtt' });
  wss.on('connection', ws => aedes.handle(createWebSocketStream(ws)));
  await new Promise(r => server.listen(port, r));
  return { close: () => { wss.clients.forEach(c => c.terminate()); server.close(); aedes.close(); }, aedes };
}

if (process.argv[1] && process.argv[1].endsWith('serve.mjs')) {
  const port = Number(process.argv[2] || 8080);
  await startServer(port);
  console.log(`http://localhost:${port}/  ·  broker ws://localhost:${port}/mqtt`);
}
