const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('net');

const { startServer } = require('./server');

test('startServer falls back to a different port when the preferred port is busy', async () => {
  const occupiedServer = net.createServer();
  await new Promise((resolve) => occupiedServer.listen(0, '127.0.0.1', resolve));
  const occupiedPort = occupiedServer.address().port;

  const server = await startServer(occupiedPort, '127.0.0.1', 2);
  assert.notStrictEqual(server.address().port, occupiedPort);

  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  await new Promise((resolve, reject) => occupiedServer.close((error) => (error ? reject(error) : resolve())));
});
