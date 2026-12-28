// เซิร์ฟเวอร์ไฟล์นิ่งเล็ก ๆ สำหรับเปิดเว็บในเครื่องและใช้ในเทสต์
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

export const serve = port => new Promise((ok, fail) => {
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const file = normalize(join(root, path.endsWith('/') ? `${path}index.html` : path));
      if (!file.startsWith(root) || file.slice(root.length).split(sep).some(p => p.startsWith('.'))) throw new Error('outside');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': `${types[extname(file)] ?? 'application/octet-stream'}; charset=utf-8` }).end(body);
    } catch { res.writeHead(404).end('not found'); }
  });
  server.once('error', fail);
  server.listen(port, '127.0.0.1', () => ok(server));
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await serve(Number(process.env.PORT) || 5173);
  console.log(`http://localhost:${server.address().port}`);
}
