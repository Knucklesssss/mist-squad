// 本機用的靜態伺服器（看圖頁、試玩）：node tools/serve.js，打開 http://localhost:8080
// 只提供專案資料夾裡的檔案，而且只聽 127.0.0.1，不開放給區網
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

// 網址路徑 → 專案裡的檔案路徑；解碼失敗或跑到專案外面就回傳 null
export function resolvePath(url, root = ROOT) {
  let path;
  try {
    path = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }
  if (path.endsWith('/')) path += 'index.html';
  const file = resolve(join(root, path));
  return file.startsWith(root + sep) ? file : null;
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  createServer(async (req, res) => {
    const file = resolvePath(req.url ?? '/');
    if (!file) {
      res.writeHead(403).end('forbidden');
      return;
    }
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
    } catch {
      res.writeHead(404).end('not found');
    }
  }).listen(8080, '127.0.0.1', () => console.log('http://localhost:8080'));
}
