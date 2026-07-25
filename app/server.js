const http = require('http');
const net = require('net');

const hostname = process.env.HOSTNAME || '0.0.0.0';
const preferredPort = Number(process.env.PORT || 3000);

function createAppServer() {
    return http.createServer((req, res) => {
        if (req.url === '/health') {
            res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('OK');
            return;
        }

        if (req.url === '/' || req.url === '/index.html') {
            const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BloatedShip Demo</title>
    <style>
      body { font-family: Arial, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
      .card { background: #111827; padding: 2rem 2.5rem; border-radius: 16px; box-shadow: 0 12px 30px rgba(0,0,0,0.25); max-width: 560px; text-align: center; }
      h1 { margin-top: 0; font-size: 2rem; }
      p { color: #cbd5e1; line-height: 1.6; }
      .pill { display: inline-block; margin-top: 0.5rem; padding: 0.4rem 0.8rem; border-radius: 999px; background: #22c55e; color: #052e16; font-weight: 700; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>BloatedShip Demo</h1>
      <p>This container is running a lean, hardened Node service with a working health endpoint.</p>
      <div class="pill">Status: Healthy</div>
    </div>
  </body>
</html>`;
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(html);
            return;
        }

        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
    });
}

function tryListen(server, port, host) {
    return new Promise((resolve, reject) => {
        server.once('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                reject(error);
                return;
            }

            reject(error);
        });

        server.listen(port, host, () => {
            resolve(port);
        });
    });
}

async function startServer(port = preferredPort, host = hostname, maxAttempts = 5) {
    const server = createAppServer();

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const candidatePort = port + attempt;

        try {
            await tryListen(server, candidatePort, host);
            console.log(`Server listening on http://${host}:${candidatePort}`);
            return server;
        } catch (error) {
            if (error.code !== 'EADDRINUSE' || attempt === maxAttempts - 1) {
                throw error;
            }
        }
    }

    throw new Error(`Unable to start server on port ${port}`);
}

if (require.main === module) {
    startServer().catch((error) => {
        console.error(error.message);
        process.exit(1);
    });
}

module.exports = {
    createAppServer,
    startServer,
};