# An Old Longing 2014 — game server prototype

## Playable multiplayer movement demo

After deployment, open:

- `/prototype` — browser-playable sea map with a movable ship and real-time shared player positions
- `/health` — health check
- `/status` — server status and legacy transport capability summary
- `/ws-test` — basic WebSocket connectivity test

Controls: WASD, arrow keys, or on-screen directional buttons. Open the prototype in two browser tabs to see the connected ships update together.

## Legacy protocol bridge — partial only

The `/ws` endpoint now handles the legacy client's verified keepalive frame (`{"t":"ping","c":...}`) and replies with `{"t":"pong","c":...,"serverNow":...}`. It also acknowledges `leaveSea` as being outside the sea and reports unsupported commands explicitly instead of silently pretending they worked.

This is **not** full legacy game compatibility. The compiled client expects the original session/ticket authentication contract and server-defined schemas for `welcome`, `snap`, `stats`, sea entry, movement, combat, inventory, and account/portal operations. Those schemas and a compatible account/session issuer are not present in this repository. The server therefore continues to report `legacyProtocolCompatible: false`; production login/game routing must not be redirected to this endpoint yet.

## Prototype data and security boundary

The movement demo assigns temporary in-memory player identities. Restarting the service clears them. It does not request or store passwords and is not connected to the production account system.

## Render

The repository root contains `render.yaml`. The service uses the `game-server` directory, Node.js, `npm install`, and `npm start`. Free services may sleep after inactivity; the first request can take time to wake the server.
