import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { build } from './build.mjs';
import { isProfileSlug } from './profiles.mjs';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.vcf': 'text/vcard; charset=utf-8',
};
const assetsPattern = /^assets\/(?:[a-z0-9_-]+\/)*[a-z0-9][a-z0-9_.-]*\.[a-z0-9]+$/i;

function resolvePath(path) {
  if (path === '/') return 'index.html';
  if (path === '/404.html') return null;
  const [slug, file, ...extra] = path.slice(1).split('/');
  if (extra.length === 0 && isProfileSlug(slug)) {
    if (!file) return `${slug}/index.html`;
    if (file === `${slug}.vcf`) return `${slug}/${file}`;
  }
  const asset = path.slice(1);
  return assetsPattern.test(asset) && types[extname(asset).toLowerCase()] ? asset : null;
}

const output = await build({ preview: true });
const port = Number(process.env.PORT ?? 4173);
const host = '127.0.0.1';

async function serve(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const [pathname, query] = request.url.split(/\?(.*)/s);
  let relative = resolvePath(pathname);
  const file = relative ? await stat(join(output, relative)).catch(() => null) : null;
  const found = file?.isFile();
  if (found && pathname !== '/' && pathname.endsWith('/')) {
    const location = pathname.slice(0, -1) + (query ? `?${query}` : '');
    response.writeHead(308, { Location: location }).end();
    return;
  }
  if (!found) relative = '404.html';

  const extension = extname(relative).toLowerCase();
  const headers = {
    'Content-Type': types[extension],
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': extension === '.html' || extension === '.vcf' ? 'no-cache' : 'private, max-age=3600',
  };
  if (extension === '.vcf') {
    headers['Content-Disposition'] = `attachment; filename="${relative.split('/').at(-1)}"`;
  }

  const compressible = ['.svg', '.css', '.html'].includes(extension);
  if (compressible) headers.Vary = 'Accept-Encoding';
  const gzip = compressible && /(?:^|,)\s*gzip\s*(?:,|$)/i.test(request.headers['accept-encoding'] ?? '');
  if (gzip) headers['Content-Encoding'] = 'gzip';
  else if (found) headers['Content-Length'] = file.size;

  response.writeHead(found ? 200 : 404, headers);
  if (request.method === 'HEAD') {
    response.end();
    return;
  }

  const stream = createReadStream(join(output, relative));
  if (gzip) await pipeline(stream, createGzip(), response);
  else await pipeline(stream, response);
}

createServer((request, response) => {
  serve(request, response).catch((error) => {
    if (error.code === 'ERR_STREAM_PREMATURE_CLOSE') return;
    if (!response.headersSent) response.writeHead(500);
    response.end();
    console.error(error);
  });
}).listen(port, host, () => {
  console.log(`Yerel ön izleme: http://${host}:${port}`);
});
