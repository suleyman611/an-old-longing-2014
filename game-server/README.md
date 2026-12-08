# An Old Longing 2014 — game server prototype

## Playable multiplayer movement demo

After deployment, open:

- `/prototype` — browser-playable sea map with a movable ship and real-time shared player positions
- `/health` — health check
- `/status` — server status and connected prototype player count
- `/ws-test` — basic WebSocket connectivity test

Controls: WASD, arrow keys, or on-screen directional buttons. Open the prototype in two browser tabs to see the connected ships update together.

## Compatibility boundary

The `/ws` endpoint still only supports connectivity pings. The compiled legacy client expects its original game backend, session/ticket authentication, and game-state messages. This prototype does **not** implement legacy account login, registration, password verification, the original world protocol, combat, inventory, or persistence. Do not redirect the production legacy login flow to this prototype and do not treat this demo as the full game.

The demo assigns temporary in-memory player identities; restarting the service clears them. No passwords are requested or stored.

## Render

The repository root contains `render.yaml`. The service uses the `game-server` directory, Node.js, `npm install`, and `npm start`. Free services may sleep after inactivity; the first request can take time to wake the server.
