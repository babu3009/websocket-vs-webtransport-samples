import asyncio
import websockets

HOST = "127.0.0.1"
PORT = 8765

async def handler(ws: websockets.WebSocketServerProtocol):
    peer = ws.remote_address
    print(f"[server] client connected: {peer}")
    try:
        async for msg in ws:
            print(f"[server] recv: {msg!r}")
            await ws.send(f"echo: {msg}")
    except websockets.ConnectionClosed:
        pass
    finally:
        print(f"[server] client disconnected: {peer}")

async def main():
    print(f"[server] WebSocket listening on ws://{HOST}:{PORT}")
    async with websockets.serve(handler, HOST, PORT):
        await asyncio.Future()  # run forever

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n[server] stopped")
