const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const port = Number(process.env.CLAW_PORT || 24816);
const host = '127.0.0.1';
const origin = 'http://' + host + ':' + port;
const root = fs.realpathSync(__dirname);
const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.csv': 'text/csv; charset=utf-8',
};
const server = http.createServer((request, response) => {
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  response.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  response.setHeader('X-Content-Type-Options', 'nosniff');

  if (request.headers.host !== host + ':' + port || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(403).end();
    return;
  }
  let name;
  try {
    name = decodeURIComponent(new URL(request.url, origin).pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (name === '/favicon.ico') { response.writeHead(204).end(); return; }
  if (name === '/') name = '/index.html';
  if (name.includes('\\') || name.includes('\0')) {
    response.writeHead(400).end();
    return;
  }
  fs.realpath(path.resolve(root, '.' + name), (error, file) => {
    const type = file && contentTypes[path.extname(file).toLowerCase()];
    if (error || !type || !file.toLowerCase().startsWith((root + path.sep).toLowerCase())) {
      response.writeHead(404).end();
      return;
    }
    fs.stat(file, (failure, info) => {
      if (failure || !info.isFile()) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, { 'Content-Type': type, 'Content-Length': info.size });
      if (request.method === 'HEAD') return response.end();
      const stream = fs.createReadStream(file);
      stream.on('error', () => response.destroy());
      response.on('close', () => stream.destroy());
      stream.pipe(response);
    });
  });
});
server.on('error', error => {
  console.error('CLAW 주소를 열 수 없습니다.', origin, error.code);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log('CLAW 16-M   ' + origin);
  console.log('게임이 실행되는 동안 이 창을 열어 두세요. Ctrl+C로 종료합니다.');
  if (!process.argv.includes('--no-open') && process.platform === 'win32') {
    const browser = spawn('explorer.exe', [origin], { stdio: 'ignore', windowsHide: true });
    browser.on('error', () => console.log('브라우저 주소창에 위 주소를 여세요.'));
  }
});

