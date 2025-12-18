"""
WebTransport echo server (Python) using pywebtransport.

Runs on: https://127.0.0.1:4433/

What it demonstrates:
- One datagram echo
- One bidirectional stream echo

For local-only convenience we generate a self-signed cert.
"""
import asyncio
from pywebtransport import ServerApp, ServerConfig, WebTransportSession
from pywebtransport.utils import generate_self_signed_cert

# In a real application, use a proper certificate
generate_self_signed_cert(hostname="localhost")

app = ServerApp(
    config=ServerConfig.create(
        certfile="localhost.crt",
        keyfile="localhost.key",
    )
)

@app.route("/")
async def echo_handler(session: WebTransportSession) -> None:
    try:
        # Handle one datagram
        datagrams = await session.datagrams
        data = await datagrams.receive()
        await datagrams.send(b"ECHO: " + data)

        # Handle one stream
        stream = await session.accept_stream()
        data = await stream.read_all()
        await stream.write_all(b"ECHO: " + data)

        await session.wait_closed()
    except asyncio.CancelledError:
        pass

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=4433)
