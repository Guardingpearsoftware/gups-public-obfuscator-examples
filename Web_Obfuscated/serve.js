// Minimal static file server for a Unity Web build. No dependencies.
// Usage: node serve.js [port] [rootDir]
const http = require('http');
const fs = require('fs');
const path = require('path');

const port = parseInt(process.argv[2], 10) || 8080;
const root = path.resolve(process.argv[3] || __dirname);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.data': 'application/octet-stream',
  '.bundle': 'application/octet-stream',
  '.symbols.json': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

// Unity's compressed builds (*.br / *.gz / *.unityweb) must be sent with a
// Content-Encoding header and the MIME type of the file underneath.
const ENCODINGS = { '.br': 'br', '.gz': 'gzip' };

function headersFor(file) {
  const headers = {
    'Cache-Control': 'no-cache',
    // Required for multithreaded builds (SharedArrayBuffer); harmless otherwise.
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Cross-Origin-Resource-Policy': 'cross-origin',
  };
  let name = file.toLowerCase();
  const enc = ENCODINGS[path.extname(name)];
  if (enc) {
    headers['Content-Encoding'] = enc;
    name = name.slice(0, -path.extname(name).length);
  }
  if (name.endsWith('.unityweb')) name = name.slice(0, -'.unityweb'.length);
  headers['Content-Type'] = MIME[path.extname(name)] || 'application/octet-stream';
  return headers;
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }

  let file = path.join(root, pathname);
  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  fs.stat(file, (err, stat) => {
    if (!err && stat.isDirectory()) {
      file = path.join(file, 'index.html');
      try { stat = fs.statSync(file); } catch { err = true; }
    }
    if (err || !stat.isFile()) {
      console.log(`404 ${req.method} ${pathname}`);
      res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }

    const headers = headersFor(file);
    headers['Content-Length'] = stat.size;
    res.writeHead(200, headers);
    console.log(`200 ${req.method} ${pathname}`);
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });
});

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is already in use.` : e.message);
  process.exit(1);
});

server.listen(port, () => {
  console.log(`Serving ${root}`);
  console.log(`  http://localhost:${port}/`);
  console.log('Press Ctrl+C to stop.');
});
