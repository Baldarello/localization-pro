// Static server per dist/ con fallback SPA e content negotiation "Markdown for Agents"
// (https://keep.md/tools/markdown-for-agents): con Accept: text/markdown restituisce la
// versione .md della pagina; gli HTML mandano header Link e Vary: Accept.
// .cjs perche' la root del repo e' "type": "module" ma in Docker stage 2 non c'e' package.json.
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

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
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const GZIP_TYPES = ['text/', 'application/json', 'application/xml', 'image/svg'];
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  // CSP: niente script inline (il bundle e' self-hosted); style/font dai CDN dei font gia' usati in index.html
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://localizationpro-api.tnl.one https://staging-localizationpro-api.tnl.one wss://localizationpro-api.tnl.one wss://staging-localizationpro-api.tnl.one; frame-ancestors 'none'; base-uri 'self'",
};

// Convenzione: la versione markdown di una pagina vive allo stesso path con suffisso .md.
const mdPathFor = (urlPath) => {
  if (urlPath === '/' || urlPath === '/.md' || urlPath === '/index.html') return '/index.md';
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

const cacheControlFor = (urlPath, type) => {
  if (urlPath.startsWith('/assets/')) return 'public, max-age=31536000, immutable';
  if (type.startsWith('text/html') || urlPath.endsWith('.md') || urlPath.endsWith('.txt') || urlPath.endsWith('.xml')) return 'no-cache';
  return 'public, max-age=3600';
};

const sendFile = (req, res, filePath, urlPath, type, extraHeaders = {}) => {
  const headers = {
    'Content-Type': type,
    'Cache-Control': cacheControlFor(urlPath, type),
    ...SECURITY_HEADERS,
    ...extraHeaders,
  };
  const body = fs.readFileSync(filePath);
  const canGzip = GZIP_TYPES.some((t) => type.startsWith(t)) && !urlPath.endsWith('.png') && (req.headers['accept-encoding'] || '').includes('gzip');
  if (req.method === 'HEAD') {
    res.writeHead(200, headers);
    return res.end();
  }
  if (canGzip) {
    headers['Content-Encoding'] = 'gzip';
    headers['Vary'] = [headers['Vary'], 'Accept-Encoding'].filter(Boolean).join(', ');
    res.writeHead(200, headers);
    return res.end(zlib.gzipSync(body, { level: 6 }));
  }
  res.writeHead(200, headers);
  res.end(body);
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
  if (filePath !== DIST && !filePath.startsWith(DIST + path.sep)) {
    res.writeHead(403);
    return res.end();
  }

  const mdRel = mdPathFor(urlPath);
  const mdFile = path.normalize(path.join(DIST, mdRel));
  // stesso guard di filePath: mdFile deve restare dentro DIST (niente path traversal via Accept: text/markdown)
  const hasMd = mdRel !== urlPath && mdFile.startsWith(DIST + path.sep) && isFile(mdFile);

  // 1) Content negotiation: Accept: text/markdown su una pagina (.html o route SPA) -> versione .md
  if (wantsMd && (urlPath.endsWith('.html') || !path.extname(urlPath) || urlPath.endsWith('/')) && hasMd) {
    return sendFile(req, res, mdFile, urlPath, 'text/markdown; charset=utf-8', { Vary: 'Accept' });
  }

  // 2) Richiesta diretta di una variante .md (es. /.md, /docs.md) -> serve il markdown
  if (urlPath.endsWith('.md') && hasMd) {
    return sendFile(req, res, mdFile, urlPath, 'text/markdown; charset=utf-8', { Vary: 'Accept' });
  }

  // 3) File statico esistente
  if (isFile(filePath)) {
    const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    const extra = type.startsWith('text/html') ? { Vary: 'Accept', ...(hasMd ? { Link: `<${mdRel}>; rel="alternate"; type="text/markdown"` } : {}) } : {};
    return sendFile(req, res, filePath, urlPath, type, extra);
  }

  // 4) Fallback SPA per route senza estensione: index.html + Link alla versione markdown
  if (!path.extname(urlPath)) {
    const headers = { Vary: 'Accept' };
    if (hasMd) headers.Link = `<${mdRel}>; rel="alternate"; type="text/markdown"`;
    return sendFile(req, res, path.join(DIST, 'index.html'), urlPath, 'text/html; charset=utf-8', headers);
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS });
  res.end('Not Found');
});

server.listen(PORT, () => console.log(`Static server on http://0.0.0.0:${PORT} (dist: ${DIST})`));
