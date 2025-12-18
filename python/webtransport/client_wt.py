"""
WebTransport echo client (Python) using pywebtransport.

Connects to: https://127.0.0.1:4433/

Note: TLS verification is disabled for local-only use.
"""
import asyncio
import ssl
from pywebtransport import ClientConfig, WebTransportClient

async def main() -> None:
    config = ClientConfig.create(verify_mode=ssl.CERT_NONE)

    async with WebTransportClient(config=config) as client:
        session = await client.connect(url="https://127.0.0.1:4433/")

        datagrams = await session.datagrams
        await datagrams.send(data=b"Hello, Datagram!")
        response = await datagrams.receive()
        print(f"Datagram echo: {response!r}")

        stream = await session.create_bidirectional_stream()
        await stream.write_all(data=b"Hello, Stream!")
        response = await stream.read_all()
        print(f"Stream echo: {response!r}")

        await session.close()

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
