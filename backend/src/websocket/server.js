const WebSocket = require('ws');

let wss;

function init(server) {
  wss = new WebSocket.Server({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log(`WS client connected (total: ${wss.clients.size})`);

    ws.on('close', () => {
      console.log(`WS client disconnected (total: ${wss.clients.size})`);
    });
  });

  return wss;
}

function broadcast(type, payload) {
  if (!wss) return;
  const message = JSON.stringify({ type, ...payload, ts: Date.now() });
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

module.exports = { init, broadcast };
