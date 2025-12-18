import asyncio
import websockets

URL = "ws://127.0.0.1:8765"

async def main():
    print(f"[client] connecting to {URL}")
    async with websockets.connect(URL) as ws:
        for i in range(1, 6):
            payload = f"message-{i}"
            print(f"[client] send: {payload!r}")
            await ws.send(payload)
            reply = await ws.recv()
            print(f"[client] recv: {reply!r}")
        await ws.close()

if __name__ == "__main__":
    asyncio.run(main())
