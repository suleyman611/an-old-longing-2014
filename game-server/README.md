# An Old Longing 2014 — temporary server

This is a temporary connectivity prototype for Render.

## Endpoints

- `GET /health` — health check
- `GET /status` — prototype status
- `wss://<render-host>/ws` — WebSocket connectivity and ping test

## Important compatibility note

This service is **not yet compatible with the original compiled game client**. It does not implement the original GL1/TEST1 handshake, login, account validation, world state, or game protocol. Do not point the legacy login form at this endpoint and expect game login to work. The original client protocol or its server-side specification is still required.

The server deliberately does not accept or store passwords. The WebSocket endpoint is only for testing connectivity until the actual client protocol and secure authentication flow are implemented.

## Render

The repository root contains a `render.yaml` Blueprint. In Render, create a Blueprint from this GitHub repository and review the service settings before deploying. The service uses the `game-server` directory, Node.js, `npm install`, and `npm start`.

Free web services can sleep after inactivity and take time to wake. Their local filesystem is ephemeral, so this prototype does not store accounts or game progress.
