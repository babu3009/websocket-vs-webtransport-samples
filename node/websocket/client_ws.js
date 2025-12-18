const WebSocket = require("ws");

const url = "ws://127.0.0.1:8081";
console.log(`[client] connecting to ${url}`);

const ws = new WebSocket(url);

ws.on("open", async () => {
  for (let i = 1; i <= 5; i++) {
    const payload = `message-${i}`;
    console.log(`[client] send: ${JSON.stringify(payload)}`);
    ws.send(payload);
    await new Promise((r) => setTimeout(r, 150));
  }
});

ws.on("message", (data) => {
  console.log(`[client] recv: ${JSON.stringify(data.toString("utf-8"))}`);
});

ws.on("close", () => console.log("[client] closed"));
ws.on("error", (err) => console.error("[client] error", err));
