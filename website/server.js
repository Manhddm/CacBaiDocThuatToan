const http = require('http');
const fs = require('fs');
const path = require('path');

const port = Number(process.env.PORT) || 3000;

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml'
};

const baseDir = __dirname;
const repoRoot = path.resolve(__dirname, '..');

const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    let decodedPath;
    try {
        decodedPath = decodeURIComponent(cleanUrl);
    } catch {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Bad Request');
        return;
    }

    let filePath;
    if (decodedPath === '/' || decodedPath === '') {
        filePath = path.join(baseDir, 'index.html');
    } else if (
        decodedPath.startsWith('/CauTrucDuLieu/') ||
        decodedPath.startsWith('/DaiSo/') ||
        decodedPath.startsWith('/DoThi/') ||
        decodedPath.startsWith('/QuyHoachDong/') ||
        decodedPath.startsWith('/ToHop/') ||
        decodedPath.startsWith('/PhuongPhapSoVaTuyenTinh/')
    ) {
        filePath = path.resolve(repoRoot, '.' + decodedPath);
    } else {
        filePath = path.resolve(baseDir, '.' + decodedPath);
    }

    // Prevent directory traversal outside repo root
    if (!filePath.startsWith(repoRoot)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
    }

    const extname = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('File not found');
            } else {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end(`Server Error: ${error.code}`);
            }
            return;
        }

        res.setHeader('Access-Control-Allow-Origin', '*');
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
    });
});

server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});

process.on('SIGINT', () => {
    server.close(() => process.exit(0));
});
