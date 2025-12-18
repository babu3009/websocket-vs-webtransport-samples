import { readFile } from "node:fs/promises";
import { createServer } from "node:https";
import { Server } from "socket.io";
import { Http3Server } from "@fails-components/webtransport";

const key = await readFile("./key.pem");
const cert = await readFile("./cert.pem");

const httpsServer = createServer({ key, cert }, async (req, res) => {
  if (req.method === "GET" && req.url === "/") {
    const content = await readFile("./index.html");
    res.writeHead(200, { "content-type": "text/html" });
    res.end(content);
  } else {
    res.writeHead(404).end();
  }
});

const port = Number(process.env.PORT || 3000);

httpsServer.listen(port, () => {
  // Use 127.0.0.1 to avoid known issues with localhost + WebTransport in some setups
  console.log(`server listening at https://127.0.0.1:${port}`);
});

const io = new Server(httpsServer, {
  transports: ["polling", "websocket", "webtransport"],
});

io.on("connection", (socket) => {
  console.log(`connected with transport ${socket.conn.transport.name}`);

  socket.conn.on("upgrade", (transport) => {
    console.log(`transport upgraded to ${transport.name}`);
  });

  socket.on("ping:app", (payload, ack) => {
    // simple request/response payload
    const out = { ok: true, received: payload, serverTime: new Date().toISOString() };
    if (typeof ack === "function") ack(out);
  });

  socket.on("disconnect", (reason) => {
    console.log(`disconnected due to ${reason}`);
  });
});

// HTTP/3 server for WebTransport sessions (QUIC/UDP)
const h3Server = new Http3Server({
  port,
  host: "0.0.0.0",
  secret: "changeit", // change for real systems
  cert,
  privKey: key,
});

h3Server.startServer();

// Forward WebTransport sessions to Socket.IO engine
(async () => {
  const stream = await h3Server.sessionStream("/socket.io/");
  const sessionReader = stream.getReader();
  while (true) {
    const { done, value } = await sessionReader.read();
    if (done) break;
    io.engine.onWebTransportSession(value);
  }
})();
