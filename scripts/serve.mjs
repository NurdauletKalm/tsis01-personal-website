// Tiny static server for dist/ (local preview only; PHP is not executed).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 8090;
const root = resolve(join(dirname(fileURLToPath(import.meta.url)), '..', 'dist'));

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
};

/** Map a URL path to a file inside dist/, or null if it escapes the root or is private. */
function resolvePath(urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  if (decoded.includes('\0')) return null;
  if (decoded.endsWith('/')) decoded += 'index.html';
  const full = resolve(root, '.' + normalize('/' + decoded));
  if (full !== root && !full.startsWith(root + sep)) return null;
  const rel = full.slice(root.length + 1).split(sep);
  if (rel[0] === 'private' || rel.some((p) => p.startsWith('.'))) return null;
  return full;
}

async function send(res, status, file) {
  const body = await readFile(file);
  res.writeHead(status, { ...HEADERS, 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(body);
}

const server = createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { ...HEADERS, Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed (PHP is not available in the local preview)');
      return;
    }
    const { pathname } = new URL(req.url, `http://${HOST}`);
    const file = resolvePath(pathname);
    if (file) {
      try {
        const info = await stat(file);
        if (info.isFile()) return await send(res, 200, file);
      } catch {
        /* fall through to 404 */
      }
    }
    const lang = /^\/(kk|ru|en)\//.exec(pathname)?.[1] || 'en';
    await send(res, 404, join(root, lang, '404.html'));
  } catch {
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Serving ${root} at http://${HOST}:${PORT}/ (Ctrl+C to stop)`);
});
