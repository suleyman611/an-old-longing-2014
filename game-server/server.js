import { createServer } from "node:http";
import { WebSocketServer } from "ws";

const PORT = Number(process.env.PORT || 10000);
const HOST = "0.0.0.0";
const startedAt = Date.now();
const clients = new Set();

const server = createServer((req, res) => {
  const url = new URL(req.url || "/", "http://localhost");

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  if (url.pathname === "/ws-test") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(`<!doctype html>
<html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>An Old Longing 2014 - Bağlantı Testi</title>
<style>
body{font:16px system-ui;max-width:680px;margin:40px auto;padding:0 18px;background:#101827;color:#eef4ff}
main{background:#1b293d;padding:24px;border-radius:14px}h1{font-size:22px}
#state{font-weight:700;color:#ffd166}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#0b1220;padding:14px;border-radius:8px;min-height:100px}
small{color:#b7c4d8}
</style>
<main><h1>An Old Longing 2014</h1><p>WebSocket bağlantı testi</p><p id="state">Bağlanıyor...</p><pre id="log">Bağlantı kurulması bekleniyor.</pre><small>Bu yalnızca bağlantı testidir; eski oyun hesabına giriş yapmaz.</small></main>
<script>
const state=document.querySelector("#state"),log=document.querySelector("#log");
const add=(v)=>{log.textContent+="\\n"+(typeof v==="string"?v:JSON.stringify(v,null,2));};
const ws=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+"/ws");
ws.addEventListener("open",()=>{state.textContent="WebSocket bağlantısı kuruldu";state.style.color="#72e6a2";add("Bağlantı açık");ws.send(JSON.stringify({type:"ping"}));});
ws.addEventListener("message",e=>{try{const m=JSON.parse(e.data);add(m);if(m.type==="pong")state.textContent="Başarılı: sunucu ping yanıtı verdi";}catch{add(e.data);}});
ws.addEventListener("error",()=>{state.textContent="Bağlantı hatası";state.style.color="#ff8d8d";add("WebSocket hata olayı");});
ws.addEventListener("close",e=>{state.textContent="Bağlantı kapandı ("+e.code+")";state.style.color="#ff8d8d";add("Bağlantı kapandı");});
</script></html>`);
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
      playersOnline: clients.size,
      maxPlayers: 100,
      version: "prototype-0.3.0",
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
    socket.write("HTTP/1.1 404 Not Found\\r\\n\\r\\n");
    socket.destroy();
    return;
  }
  wss.handleUpgrade(request, socket, head, (ws) => wss.emit("connection", ws, request));
});

wss.on("connection", (ws) => {
  clients.add(ws);
  ws.on("close", () => clients.delete(ws));
  ws.on("error", () => clients.delete(ws));

  ws.send(JSON.stringify({
    type: "server.hello",
    game: "An Old Longing 2014",
    serverMode: "prototype",
    gameProtocolCompatible: false,
    message: "WebSocket bağlantısı açık. Eski istemci için yalnızca ping/pong uyumluluğu eklendi; hesap ve oyun protokolü henüz tamamlanmadı."
  }));

  ws.on("message", (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      ws.send(JSON.stringify({ t: "error", code: "INVALID_JSON" }));
      return;
    }

    // Prototip test istemcisi
    if (message?.type === "ping") {
      ws.send(JSON.stringify({ type: "pong", at: Date.now() }));
      return;
    }

    // Eski oyun istemcisinin gerçek ping/pong biçimi
    if (message?.t === "ping") {
      ws.send(JSON.stringify({
        t: "pong",
        c: message.c,
        serverNow: Date.now()
      }));
      return;
    }

    if (message?.type === "client.hello") {
      ws.send(JSON.stringify({
        type: "server.notice",
        code: "PROTOTYPE_ONLY",
        accepted: false,
        message: "Sunucu erişilebilir; eski istemci hesap ve oyun protokolü henüz entegre edilmedi."
      }));
      return;
    }

    ws.send(JSON.stringify({
      t: "error",
      code: "UNSUPPORTED_MESSAGE",
      message: "Bu prototip henüz hesap doğrulama veya oyun mesajlarını desteklemiyor."
    }));
  });
});

server.listen(PORT, HOST, () => {
  console.log(`An Old Longing 2014 prototype server listening on ${HOST}:${PORT}`);
});
