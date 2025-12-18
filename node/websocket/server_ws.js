const WebSocket = require("ws");

const host = "127.0.0.1";
const port = 8081;

const wss = new WebSocket.Server({ host, port });

wss.on("connection", (ws, req) => {
  const peer = `${req.socket.remoteAddress}:${req.socket.remotePort}`;
  console.log(`[server] client connected: ${peer}`);

  ws.on("message", (data) => {
    const msg = data.toString("utf-8");
    console.log(`[server] recv: ${JSON.stringify(msg)}`);
    ws.send(`echo: ${msg}`);
  });

  ws.on("close", () => console.log(`[server] client disconnected: ${peer}`));
});

console.log(`[server] WebSocket listening on ws://${host}:${port}`);
