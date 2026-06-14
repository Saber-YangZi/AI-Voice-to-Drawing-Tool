const http = require('http');
const https = require('https');
const url = require('url');

const PORT = 3001;

const server = http.createServer((req, res) => {
  // CORS 预检请求
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': '*',
    });
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);

  if (parsedUrl.pathname === '/image-proxy') {
    const targetUrl = parsedUrl.query.url;

    if (!targetUrl) {
      res.writeHead(400, {
        'Content-Type': 'text/plain',
        'Access-Control-Allow-Origin': '*',
      });
      res.end('Missing URL parameter');
      return;
    }

    const targetParsed = url.parse(targetUrl);
    const options = {
      hostname: targetParsed.hostname,
      path: targetParsed.path,
      method: 'GET',
      headers: {
        'Referer': targetParsed.hostname,
        'User-Agent': 'Mozilla/5.0',
      },
    };

    const protocol = targetUrl.startsWith('https') ? https : http;
    const proxyReq = protocol.request(options, (proxyRes) => {
      // 只允许成功响应和图片类型通过
      const contentType = proxyRes.headers['content-type'] || '';
      const isImage = contentType.startsWith('image/') ||
                      contentType.startsWith('application/octet-stream');

      // 非 2xx 或非图片类型 → 返回错误
      if (proxyRes.statusCode < 200 || proxyRes.statusCode >= 300) {
        res.writeHead(502, {
          'Content-Type': 'text/plain',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(`Upstream returned ${proxyRes.statusCode}`);
        return;
      }

      res.writeHead(proxyRes.statusCode, {
        'Content-Type': contentType || 'image/png',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': '*',
        'Cache-Control': 'public, max-age=3600',
      });
      proxyRes.pipe(res);
    });

    proxyReq.on('error', (err) => {
      console.error('Proxy request error:', err);
      res.writeHead(500, {
        'Content-Type': 'text/plain',
        'Access-Control-Allow-Origin': '*',
      });
      res.end('Proxy request failed');
    });

    proxyReq.end();
  } else {
    res.writeHead(404, {
      'Content-Type': 'text/plain',
      'Access-Control-Allow-Origin': '*',
    });
    res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`Image proxy server running on http://localhost:${PORT}`);
});