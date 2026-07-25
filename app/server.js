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
