const http = require('http');
const net = require('net');

const hostname = process.env.HOSTNAME || '0.0.0.0';
const preferredPort = Number(process.env.PORT || 3000);
const demoVariant = process.env.APP_VARIANT || 'default';

function getVariantDetails() {
    if (demoVariant === 'before') {
        return {
            title: 'Before: Bloated Baseline',
            subtitle: 'This image shows the larger, less secure starting point with extra runtime surface area.',
            badge: 'Baseline Build',
            accent: '#f59e0b',
            accentBg: '#fff7ed',
            textColor: '#7c2d12',
        };
    }

    if (demoVariant === 'after') {
        return {
            title: 'After: Hardened Runtime',
            subtitle: 'This image is leaner, runs as a non-root user, and keeps only the app runtime needed to serve traffic.',
            badge: 'Hardened Build',
            accent: '#22c55e',
            accentBg: '#f0fdf4',
            textColor: '#14532d',
        };
    }

    return {
        title: 'BloatedShip Demo',
        subtitle: 'A simple Node.js container demo with a working health endpoint.',
        badge: 'Healthy',
        accent: '#3b82f6',
        accentBg: '#eff6ff',
        textColor: '#1d4ed8',
    };
}

function createAppServer() {
    return http.createServer((req, res) => {
        if (req.url === '/health') {
            res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('OK');
            return;
        }

        if (req.url === '/' || req.url === '/index.html') {
            const variant = getVariantDetails();
            const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${variant.title}</title>
    <style>
      :root { color-scheme: dark; }
      body { font-family: Arial, sans-serif; background: linear-gradient(135deg, #020617, #0f172a); color: #f8fafc; margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
      .card { background: rgba(17,24,39,0.95); padding: 2rem 2.5rem; border-radius: 20px; box-shadow: 0 20px 45px rgba(0,0,0,0.3); max-width: 620px; text-align: center; border: 1px solid rgba(255,255,255,0.08); }
      h1 { margin-top: 0; font-size: 2rem; margin-bottom: 0.5rem; }
      p { color: #cbd5e1; line-height: 1.7; margin-bottom: 1rem; }
      .pill { display: inline-block; margin-top: 0.3rem; padding: 0.5rem 0.9rem; border-radius: 999px; background: ${variant.accentBg}; color: ${variant.textColor}; font-weight: 700; border: 1px solid ${variant.accent}; }
      .subtle { margin-top: 1rem; font-size: 0.95rem; color: #94a3b8; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${variant.title}</h1>
      <p>${variant.subtitle}</p>
      <div class="pill">${variant.badge}</div>
      <div class="subtle">Health endpoint: /health</div>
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