import { createServer } from "node:http";
import { WebSocketServer } from "ws";

const PORT = Number(process.env.PORT || 10000);
const HOST = "0.0.0.0";
const startedAt = Date.now();

const server = createServer((req, res) => {
  const url = new URL(req.url || "/", "http://localhost");

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  if (url.pathname === "/" || url.pathname === "/health") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({
      ok: true,
      service: "An Old Longing 2014 temporary game gateway",
      mode: "prototype",
      gameProtocolCompatible: false,
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000)
    }));
    return;
  }

  if (url.pathname === "/status") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({
      online: true,
      playersOnline: 0,
      maxPlayers: 100,
      version: "prototype-0.1.0",
      maintenance: false,
      gameProtocolCompatible: false
    }));
    return;
  }

  res.writeHead(404, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ ok: false, error: "Not found" }));
});

const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (request, socket, head) => {
  const pathname = new URL(request.url || "/", "http://localhost").pathname;
  if (pathname !== "/ws") {
    socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
    socket.destroy();
    return;
  }
  wss.handleUpgrade(request, socket, head, (ws) => wss.emit("connection", ws, request));
});

wss.on("connection", (ws) => {
  ws.send(JSON.stringify({
    type: "server.hello",
    game: "An Old Longing 2014",
    serverMode: "prototype",
    gameProtocolCompatible: false,
    message: "Bağlantı testi başarılı. Bu uç nokta henüz eski oyun istemcisiyle uyumlu değildir."
  }));

  ws.on("message", (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      ws.send(JSON.stringify({ type: "error", code: "INVALID_JSON" }));
      return;
    }

    if (message?.type === "ping") {
      ws.send(JSON.stringify({ type: "pong", at: Date.now() }));
      return;
    }

    if (message?.type === "client.hello") {
      ws.send(JSON.stringify({
        type: "server.notice",
        code: "PROTOTYPE_ONLY",
        accepted: false,
        message: "Sunucu erişilebilir; eski istemci giriş protokolü henüz entegre edilmedi."
      }));
      return;
    }

    ws.send(JSON.stringify({
      type: "server.notice",
      code: "UNSUPPORTED_MESSAGE",
      message: "Bu prototip yalnızca bağlantı ve ping testini destekler."
    }));
  });
});

server.listen(PORT, HOST, () => {
  console.log(`An Old Longing 2014 prototype server listening on ${HOST}:${PORT}`);
});
