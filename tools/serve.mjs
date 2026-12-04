// Serveur statique local, sans dépendance. Usage : node tools/serve.mjs [port]  (défaut 8046, ou PORT)
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../musee-2046/', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4'
};

export function resolvePath(urlPath) {
  let decoded;
  try { decoded = decodeURIComponent(urlPath.split('?')[0]); } catch { return null; }
  const file = normalize(join(ROOT, decoded.endsWith('/') ? decoded + 'index.html' : decoded));
  return file.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep) ? file : null;
}

export function createSiteServer() {
  return createServer((req, res) => {
    const file = resolvePath(req.url);
    let stats;
    try { stats = file && statSync(file); } catch { stats = null; }
    if (!stats || !stats.isFile()) {
      // Même comportement que Vercel : la page 404.html du site, avec le statut 404.
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      createReadStream(join(ROOT, '404.html')).on('error', () => res.end('Introuvable')).pipe(res);
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': stats.size });
    if (req.method === 'HEAD') { res.end(); return; }
    createReadStream(file).pipe(res);
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  const port = Number(process.argv[2] || process.env.PORT || 8046);
  createSiteServer().listen(port, '127.0.0.1', () => console.log(`Musée servi sur http://127.0.0.1:${port}/  (Ctrl+C pour arrêter)`));
}
