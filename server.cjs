// Static server per dist/ con fallback SPA e content negotiation "Markdown for Agents"
// (https://keep.md/tools/markdown-for-agents): con Accept: text/markdown restituisce la
// versione .md della pagina; gli HTML advertised la versione md via header Link e Vary: Accept.
// .cjs perche' la root del repo e' "type": "module" ma in Docker stage 2 non c'e' package.json.
const http = require('http');
const fs = require('fs');
const path = require('path');

const DIST = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 5173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

// Convenzione: la versione markdown di una pagina vive allo stesso path con suffisso .md.
const mdPathFor = (urlPath) => {
  if (urlPath === '/' || urlPath === '/.md') return '/index.md';
  if (urlPath.endsWith('/')) return urlPath + 'index.md';
  if (urlPath.endsWith('.html')) return urlPath.slice(0, -5) + '.md';
  return urlPath + '.md';
};

const isFile = (p) => {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
};

const sendFile = (res, filePath, type, extraHeaders = {}) => {
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', ...extraHeaders });
  fs.createReadStream(filePath).pipe(res);
};

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400);
    return res.end();
  }
  const wantsMd = (req.headers.accept || '').split(',').some((a) => a.trim().startsWith('text/markdown'));
  const filePath = path.normalize(path.join(DIST, urlPath));
  if (!filePath.startsWith(DIST)) {
    res.writeHead(403);
    return res.end();
  }

  // 1) File statico esistente (compresi .md/.txt/.xml richiesti direttamente)
  if (isFile(filePath)) {
    return sendFile(res, filePath, MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
  }

  // 1b) Richiesta diretta di una variante .md (es. /.md, /docs.md) -> serve il markdown
  const mdRel = mdPathFor(urlPath);
  if (urlPath.endsWith('.md') && isFile(path.join(DIST, mdRel))) {
    return sendFile(res, path.join(DIST, mdRel), 'text/markdown; charset=utf-8', { Vary: 'Accept' });
  }

  // 2) Content negotiation: Accept: text/markdown e la pagina ha una versione .md
  if (wantsMd) {
    const mdFile = path.join(DIST, mdPathFor(urlPath));
    if (isFile(mdFile)) {
      return sendFile(res, mdFile, 'text/markdown; charset=utf-8', { Vary: 'Accept' });
    }
  }

  // 3) Fallback SPA per route senza estensione: index.html + Link alla versione markdown
  if (!path.extname(urlPath)) {
    const headers = { Vary: 'Accept' };
    if (isFile(path.join(DIST, mdRel))) {
      headers.Link = `<${mdRel}>; rel="alternate"; type="text/markdown"`;
    }
    return sendFile(res, path.join(DIST, 'index.html'), 'text/html; charset=utf-8', headers);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, () => console.log(`Static server on http://0.0.0.0:${PORT} (dist: ${DIST})`));
