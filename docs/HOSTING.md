# Hosting the web demo

A public link anyone can open in Chrome or Edge, running on the owner's keys. One process serves both the page and its WebSocket, the same server the desktop app bundles. It needs a host that keeps WebSockets open, such as Render, Fly or Railway, not serverless functions.

## Deploy on Render

1. Push this repo to GitHub. In Render, choose **New › Blueprint** and pick the repo. It reads `render.yaml` and builds the `Dockerfile`.
2. When asked, paste `ANTHROPIC_API_KEY` and `DEEPGRAM_API_KEY`.
3. Open the `https://….onrender.com` URL it gives you. Render sets `RENDER_EXTERNAL_URL`, and the server accepts sockets from that origin. On another host, set `ALLOWED_ORIGINS` to the page's https origin.

The `starter` plan stays awake. On the free plan the first visit after 15 idle minutes waits about a minute.

## What it costs, and the caps

A public link spends your keys on every visitor, so two daily caps are shared by all of them and reset at midnight UTC:

- `DAILY_CLAUDE_CALLS` (2000 in `render.yaml`): guesses and brief glossaries. Past the cap, the page says the service is busy until the next day.
- `DAILY_DEEPGRAM_MINUTES` (300): audio streamed to Deepgram. Past the cap, sessions carry on with the browser's own speech recognition, which costs nothing.

Each session also keeps its own limit of 60 Claude calls a minute. Leave either variable unset for no cap. Set a spending limit in the Anthropic and Deepgram consoles as well: these caps live in memory and restart with the server.

## Differences from the desktop app

- The overlay sits in a browser tab, not over other apps.
- The microphone needs https, which the host provides.
- Words still go to Anthropic and Deepgram, now by way of the host. Nothing is stored, and info-level logs never contain words.

## Run the image locally

```sh
docker build -t tott .
docker run --rm -p 10000:10000 -e ALLOWED_ORIGINS=http://localhost:10000 --env-file .env tott
```

Then open http://localhost:10000.
