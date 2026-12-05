import http from "node:http";
import { WebSocketServer } from "ws";
import { handleFeatureRequest } from "./features.mjs";
import { handleAdminRequest } from "./admin.mjs";

const port = Number(process.env.PORT || 8080);
const host = "0.0.0.0";
const startedAt = Date.now();
const supabaseUrl = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || "";
const protocolReady = process.env.GAME_PROTOCOL_READY === "true";

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  res.setHeader("Access-Control-Allow-Origin", process.env.ALLOWED_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }

  if (url.pathname === "/health" || url.pathname === "/status") {
    res.writeHead(200);
    return res.end(JSON.stringify({
      online: true,
      service: "an-old-longing-game-server",
      gameProtocolReady: protocolReady,
      playersOnline: 0,
      maxPlayers: Number(process.env.MAX_PLAYERS || 1000),
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      version: process.env.SERVER_VERSION || "0.1.0",
      maintenance: process.env.MAINTENANCE_MODE === "true"
    }));
  }

  if (handleAdminRequest(req, res, url, () => ({
    online: true,
    service: "an-old-longing-game-server",
    gameProtocolReady: protocolReady,
    playersOnline: 0,
    maxPlayers: Number(process.env.MAX_PLAYERS || 1000),
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    version: process.env.SERVER_VERSION || "0.1.0",
    maintenance: process.env.MAINTENANCE_MODE === "true"
  }))) return;

  if (await handleFeatureRequest(req, res, url)) return;

  if (url.pathname === "/api/session" && req.method === "GET") {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token || !supabaseUrl || !supabaseAnonKey) {
      res.writeHead(401);
      return res.end(JSON.stringify({ authenticated: false, error: "Missing bearer token or Supabase server configuration." }));
    }
    try {
      const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
        headers: { apikey: supabaseAnonKey, Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(5000)
      });
      if (!response.ok) {
        res.writeHead(401);
        return res.end(JSON.stringify({ authenticated: false }));
      }
      const user = await response.json();
      res.writeHead(200);
      return res.end(JSON.stringify({ authenticated: true, user: { id: user.id, email: user.email || null } }));
    } catch {
      res.writeHead(503);
      return res.end(JSON.stringify({ authenticated: false, error: "Authentication provider unavailable." }));
    }
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: "Not found" }));
});

const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });
server.on("upgrade", (req, socket, head) => {
  const pathname = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`).pathname;
  if (pathname !== "/ws") { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, ws => wss.emit("connection", ws, req));
});

wss.on("connection", ws => {
  if (!protocolReady) {
    ws.send(JSON.stringify({
      type: "server_status",
      code: "GAME_PROTOCOL_NOT_CONFIGURED",
      message: "Sunucu altyapısı çevrimiçi; özgün oyun istemcisi protokol adaptörü henüz kurulmadı."
    }));
    ws.close(1013, "Game protocol adapter not configured");
    return;
  }
  // The original game's wire protocol adapter must be implemented here
  // before enabling GAME_PROTOCOL_READY=true.
  ws.close(1013, "Game protocol adapter unavailable");
});

server.listen(port, host, () => {
  console.log(`An Old Longing server listening on ${host}:${port}`);
});
