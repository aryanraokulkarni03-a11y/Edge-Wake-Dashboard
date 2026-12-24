# Edge-Wake Dashboard

Team Luna's V2 prototype shows when an Edge-Wake device connects, starts sending audio and returns a transcript. [Replay a one-second command](tests/fixtures/null-session.json) without a board, microphone or API key.

## One second of audio

The [Python simulator](https://github.com/aryanraokulkarni03-a11y/Edge-Wake-ASR-Server#run-the-loopback-demo) sent a synthetic tone to the local service. The capture uses a fixed example port. Run the same events through the dashboard's state reducer and labels with Node 22.24.0.

```sh
npm run replay
```

| Event | What the dashboard shows |
| --- | --- |
| `devices_snapshot` | Looking for Edge-Wake on Wi-Fi. No device was connected yet. |
| `device_connected` | Edge-Wake online |
| `stream_started` | Wake word detected locally. The simulator supplied this trigger. |
| `final` | Edge-Wake online, with `<no ASR configured: 1.00 s captured>` in the transcript panel |
| `device_disconnected` | Looking for Edge-Wake on Wi-Fi again |

The null backend measures audio duration. It cannot evaluate wake-word detection or speech accuracy.

## Run the dashboard

```sh
npm ci
npm run dev
```

Open the printed local URL. Start the [ASR service and simulator](https://github.com/aryanraokulkarni03-a11y/Edge-Wake-ASR-Server#run-the-loopback-demo) to see the events live. The browser subscribes to `ws://127.0.0.1:8770/dashboard`. Set `NEXT_PUBLIC_EDGEWAKE_WS_URL` before building for another endpoint. The browser receives status and transcript messages. Audio travels from the device to the server.

After a disconnect the dashboard retries every two seconds. The service sends the current device list on reconnect. The [device panel](components/wifi-device-monitor.tsx) selects the first device in the snapshot and keeps the remaining devices available if it disconnects. The [transcript panel](components/live-command-status.tsx) shows the latest partial or final message.

## Team and checks

Team Luna's device handles wake-word detection. The Python service handles audio and recognition. Aryan Vishnu Rao's dashboard work includes [ESP32 USB telemetry](https://github.com/aryanraokulkarni03-a11y/Edge-Wake-Dashboard/commit/cf25f4f3adafa97cd8fcc76a311bad74d617fc27), [live transcripts](https://github.com/aryanraokulkarni03-a11y/Edge-Wake-Dashboard/commit/e7bc8ee) and [discovery after refresh](https://github.com/aryanraokulkarni03-a11y/Edge-Wake-Dashboard/commit/a6c4cee). The current [home route](app/page.tsx) uses WebSockets. The USB telemetry parser is tested separately.

```sh
npm run test:device
npm run test:telemetry
npm run lint
npm run build
```

The frontend uses React, Vite and vinext. For a static export, set `VERCEL=1` before `npm run build`. The [workflow](.github/workflows/dashboard.yml) checks for `dist/client/index.html`. Use the Node version in [.nvmrc](.nvmrc). Node 24.14.1 on Windows hit a shutdown assertion during export.
