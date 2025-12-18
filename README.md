# WebSocket vs WebTransport: Clone-and-Run Samples (Python + Node.js)

This repo contains small, focused examples that you can run locally to **feel** the difference between:
- **WebSocket** (TCP, ordered, reliable)
- **WebTransport** (HTTP/3 over QUIC, with *streams* and *datagrams*)

The goal is practical: you should be able to clone this repo, run one server and one client, and see messages flow.

## Repo layout

```text
.
├─ python/
│  ├─ websocket/
│  │  ├─ server_ws.py
│  │  └─ client_ws.py
│  ├─ webtransport/
│  │  ├─ server_wt.py
│  │  └─ client_wt.py
│  └─ requirements.txt
├─ node/
│  ├─ websocket/
│  │  ├─ server_ws.js
│  │  ├─ client_ws.js
│  │  └─ package.json
│  └─ webtransport/
│     ├─ index.js
│     ├─ index.html
│     ├─ open_browser.sh
│     └─ package.json
└─ diagrams/
   └─ how-it-runs.mmd
```

## Prerequisites

- Python 3.10+
- Node.js 18+ (Node LTS recommended)
- OpenSSL (for local TLS certificates)
- A Chromium-based browser (Chrome/Edge) for the Node WebTransport demo

## Quick start

### 1) Python: WebSocket (server + client)

```bash
cd python
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt

python websocket/server_ws.py
```

In a new terminal:

```bash
cd python
source .venv/bin/activate
python websocket/client_ws.py
```

### 2) Python: WebTransport (server + client)

This uses **pywebtransport**, a Python WebTransport stack.

Terminal 1:

```bash
cd python
source .venv/bin/activate
python webtransport/server_wt.py
```

Terminal 2:

```bash
cd python
source .venv/bin/activate
python webtransport/client_wt.py
```

Notes:
- The client intentionally disables TLS verification (local-only) to keep the demo frictionless.
- For anything beyond local experiments, use a proper certificate and verification.

### 3) Node.js: WebSocket (server + client)

Terminal 1:

```bash
cd node/websocket
npm install
npm run server
```

Terminal 2:

```bash
cd node/websocket
npm run client
```

### 4) Node.js: WebTransport “playground” (Socket.IO upgrade path)

This demo uses Socket.IO, configured to **accept WebTransport**, and still fall back to WebSocket if WebTransport fails.
It also serves a small HTML page that shows the currently active transport.

Create a short-lived self-signed cert (required for WebTransport secure context):

```bash
cd node/webtransport
openssl req -new -x509 -nodes \
  -out cert.pem \
  -keyout key.pem \
  -newkey ec \
  -pkeyopt ec_paramgen_curve:prime256v1 \
  -subj '/CN=127.0.0.1' \
  -days 14
```

Install and start:

```bash
cd node/webtransport
npm install
npm start
```

Open the “playground” in Chromium with the SPKI allow-list flag:

```bash
cd node/webtransport
bash ./open_browser.sh
```

If your browser shows a WebTransport error, this demo has a common workaround:
- Use `https://127.0.0.1:3000` (not `localhost`).

## How to read the demos (what to look for)

- **WebSocket samples**: one logical “pipe” per connection.
- **WebTransport samples**:
  - **Datagrams**: fire-and-forget messages (no guaranteed delivery).
  - **Streams**: reliable, ordered, backpressure-aware streams that can be multiplexed.

## Migration note (WebSocket → WebTransport)

A pragmatic migration plan (reflected in `node/webtransport`):
1. Keep your app semantics (events, rooms, reconnection).
2. Add WebTransport as an additional transport option.
3. Let clients negotiate: WebTransport when available, WebSocket otherwise.
4. Use observability to validate: latency, packet loss sensitivity, and error rates.

In real systems, you do not migrate “everything” at once. You migrate the traffic that benefits:
- high-frequency updates
- latency-sensitive UI loops
- multi-stream workloads where head-of-line blocking hurts

## Mermaid flow diagram

See `diagrams/how-it-runs.mmd`.

---

### Safety and production caveat

These are educational samples. Do not copy-paste the TLS verification settings into production.
