/**
 * Minimal static server for the production Vite build.
 *
 * Serves ./dist on 0.0.0.0:$PORT with an SPA fallback so client-side routing
 * and reloads work. Hashed assets get long-lived caching; index.html is
 * always revalidated so players pick up new builds.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';

const PORT = Number(process.env.PORT || 3000);
const ROOT = join(process.cwd(), 'dist');
const INDEX = join(ROOT, 'index.html');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.hdr': 'application/octet-stream',
  '.wasm': 'application/wasm',
};

const send = (res, status, body, headers = {}) => {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
  res.end(body);
};

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    return;
  }

  const rawPath = (req.url || '/').split('?')[0].split('#')[0];
  let pathname;
  try {
    pathname = decodeURIComponent(rawPath);
  } catch {
    send(res, 400, 'Bad Request');
    return;
  }

  let filePath = normalize(join(ROOT, pathname));
  // Contain traversal attempts to the built client directory.
  if (filePath !== ROOT && !filePath.startsWith(ROOT + sep)) {
    send(res, 403, 'Forbidden');
    return;
  }

  let isFile = false;
  try {
    isFile = existsSync(filePath) && statSync(filePath).isFile();
  } catch {
    isFile = false;
  }

  if (!isFile) {
    // SPA fallback for unknown paths that are not asset requests.
    if (extname(pathname)) {
      send(res, 404, 'Not Found');
      return;
    }
    filePath = INDEX;
    if (!existsSync(filePath)) {
      send(res, 500, 'Build output missing');
      return;
    }
  }

  const ext = extname(filePath).toLowerCase();
  const hashed = /-[A-Za-z0-9_-]{8,}\.(js|css|woff2?|png|jpg|svg|webp)$/.test(filePath);
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': hashed
      ? 'public, max-age=31536000, immutable'
      : 'no-cache, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
  };

  if (req.method === 'HEAD') {
    res.writeHead(200, headers);
    res.end();
    return;
  }

  res.writeHead(200, headers);
  const stream = createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) send(res, 500, 'Read error');
    else res.destroy();
  });
  stream.pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Beirut Streets 3D serving ${ROOT} on 0.0.0.0:${PORT}`);
});
