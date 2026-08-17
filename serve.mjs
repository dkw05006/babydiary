// 똘망이 기록장 — 로컬 미리보기 서버
// 사용법:  node serve.mjs      → http://localhost:5173
import { createServer } from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { join, extname, normalize, basename } from 'node:path';

const ROOT = import.meta.dirname;
const PORT = Number(process.env.PORT) || 5173;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif':  'image/gif',
  '.mp4':  'video/mp4',
  '.webm': 'video/webm',
  '.mov':  'video/quicktime',
  '.txt':  'text/plain; charset=utf-8'
};

createServer(async (req, res) => {
  try {
    const parsed = new URL(req.url, 'http://x');
    let path = decodeURIComponent(parsed.pathname);
    if (path === '/') path = '/index.html';

    /* 영상 재인코딩 결과를 media/ 에 저장하는 로컬 전용 엔드포인트.
       localhost 개발용이며 배포된 사이트에서는 동작하지 않습니다. */
    if (req.method === 'POST' && path === '/__save') {
      const name = basename(parsed.searchParams.get('name') || '');
      if (!/^[\w.-]+\.(mp4|webm|jpg|png)$/i.test(name)) {
        res.writeHead(400).end('bad name');
        return;
      }
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const buf = Buffer.concat(chunks);
      await writeFile(join(ROOT, 'media', name), buf);
      console.log(`saved media/${name}  (${(buf.length / 1048576).toFixed(2)} MB)`);
      res.writeHead(200, { 'Content-Type': 'text/plain' }).end(String(buf.length));
      return;
    }

    const full = join(ROOT, normalize(path).replace(/^(\.\.[/\\])+/, ''));
    if (!full.startsWith(ROOT)) { res.writeHead(403).end('forbidden'); return; }

    const info = await stat(full);
    if (!info.isFile()) { res.writeHead(404).end('not found'); return; }

    const type = TYPES[extname(full).toLowerCase()] || 'application/octet-stream';

    // 동영상은 구간 요청(seek)을 지원해야 크롬에서 재생됩니다
    const range = req.headers.range;
    if (range && type.startsWith('video/')) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      const start = m[1] ? Number(m[1]) : 0;
      const end = m[2] ? Number(m[2]) : info.size - 1;
      const buf = await readFile(full);
      res.writeHead(206, {
        'Content-Type': type,
        'Content-Range': `bytes ${start}-${end}/${info.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1
      });
      res.end(buf.subarray(start, end + 1));
      return;
    }

    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    res.end(await readFile(full));
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('not found');
  }
}).listen(PORT, () => {
  console.log(`똘망이 기록장 → http://localhost:${PORT}`);
});
