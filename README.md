# Fleet Relay · Tracking Lab

A React/Vite demo for following a fictional delivery fleet, investigating a lost signal, and replaying telemetry without any live tracking service.

![Fleet Relay overview](docs/screenshots/01-fleet-monitor.png)

## Try the workflow

1. Select **Signal stale**. The selected vehicle is pinned at its last known fix; speed and ETA are unavailable.
2. Filter the event timeline to **Signal events** and move **Replay minute** to 14. A recovery event appears, and the vehicle leaves the stale filter.
3. Return to **All**, select FLT-203, and press **Play simulation**. Progress and ETA update until delivery. Use **Step** or **Reset** to reproduce the same state.

[Signal investigation](docs/screenshots/02-signal-investigation.png) · [Mobile view](docs/screenshots/03-mobile.png)

## Run and verify

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The route model uses deterministic progress through hand-drawn waypoint chains; one simulation minute advances each 850 ms during playback. ETA is based on the simulator's fixed rate, not road traffic or a navigation estimate. Playwright exercises the user workflows and regenerates the screenshots from the production build.

The map, routes, depots, vehicle IDs, and events are all fictional. The app does not fetch location data, use an external map provider, or require credentials. The build output is static and can be hosted from `dist/`.
