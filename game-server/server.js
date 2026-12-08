import { createServer } from "node:http";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import { WebSocketServer, WebSocket } from "ws";
import { readFile } from "node:fs/promises";

const PORT = Number(process.env.PORT || 10000);
const HOST = "0.0.0.0";
const startedAt = Date.now();
const legacyClients = new Set();
const legacyPlayers = new Map();
const players = new Map();
const authSessions = new Map();
const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";
const worldDataUrl = new URL("../Vercel-Site/map/", import.meta.url);
let worldIndexCache;
let worldLayoutsCache;
let islandMasksCache;
async function loadWorldData() {
  worldIndexCache ??= readFile(new URL("maps.json", worldDataUrl), "utf8").then(JSON.parse);
  worldLayoutsCache ??= readFile(new URL("procedural-maps.json", worldDataUrl), "utf8").then(JSON.parse);
  islandMasksCache ??= readFile(new URL("islands.json", worldDataUrl), "utf8").then(JSON.parse);
  return Promise.all([worldIndexCache, worldLayoutsCache, islandMasksCache]);
}


const prototypePage = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>An Old Longing 2014 — Oynanabilir Prototip</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#081522;color:#eef5ff;font:15px system-ui}header{padding:14px 18px;background:#10263a;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}h1{font-size:18px;margin:0}#status{color:#9ee6b5}main{max-width:1100px;margin:18px auto;padding:0 14px}#sea{width:100%;height:min(68vh,620px);min-height:360px;display:block;background:#12617b;border:2px solid #7896a8;border-radius:12px;touch-action:none}section{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0}.controls{display:grid;grid-template-columns:repeat(3,52px);gap:6px;margin-left:auto}.controls button, .action{background:#203e58;color:white;border:1px solid #66839a;border-radius:8px;padding:12px;cursor:pointer}.controls button:active,.action:active{background:#396b8e}small{color:#a9bbca}
</style></head><body><header><h1>An Old Longing 2014 — Deniz Prototipi</h1><strong id="status">Sunucuya bağlanıyor…</strong></header>
<main><section><label>Kaptan adı <input id="name" maxlength="18" value="Kaptan" autocomplete="nickname"></label><button class="action" id="join">Bağlan / Yeniden adlandır</button><span id="count">Oyuncu: 0</span><small>WASD / ok tuşları veya ekrandaki yön tuşları</small></section>
<canvas id="sea" width="1000" height="600" aria-label="Deniz haritası"></canvas>
<section><span>Gemi hareketi: <b>aktif</b></span><span id="coords">Konum: —</span><div class="controls"><span></span><button data-dir="up">▲</button><span></span><button data-dir="left">◀</button><button data-dir="down">▼</button><button data-dir="right">▶</button></div></section>
<p><small>Bu, Render üzerinde çalışan bağımsız çok oyunculu hareket prototipidir. Eski hesap sistemi ve eski istemci henüz bu prototipe bağlı değildir.</small></p></main>
<script>
const canvas=document.querySelector('#sea'),ctx=canvas.getContext('2d'),statusEl=document.querySelector('#status'),countEl=document.querySelector('#count'),coords=document.querySelector('#coords'),nameEl=document.querySelector('#name');
let id=null,players=[],keys=new Set(),socket;
function connect(){const proto=location.protocol==='https:'?'wss:':'ws:';socket=new WebSocket(proto+'//'+location.host+'/prototype-ws');socket.onopen=()=>{statusEl.textContent='Sunucu bağlantısı kuruldu';send({type:'join',name:nameEl.value.trim()||'Kaptan'});};socket.onclose=()=>{statusEl.textContent='Bağlantı kesildi — yenile';};socket.onerror=()=>{statusEl.textContent='Bağlantı hatası';};socket.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='welcome'){id=m.id;}if(m.type==='state'){players=m.players;countEl.textContent='Oyuncu: '+players.length;const me=players.find(p=>p.id===id);if(me)coords.textContent='Konum: '+Math.round(me.x)+', '+Math.round(me.y);draw();}if(m.type==='error')statusEl.textContent=m.message;};}
function send(v){if(socket&&socket.readyState===1)socket.send(JSON.stringify(v));}
function move(){let dx=0,dy=0;if(keys.has('arrowup')||keys.has('w'))dy--;if(keys.has('arrowdown')||keys.has('s'))dy++;if(keys.has('arrowleft')||keys.has('a'))dx--;if(keys.has('arrowright')||keys.has('d'))dx++;if(dx||dy)send({type:'move',dx,dy});}
window.addEventListener('keydown',e=>{if(e.target instanceof HTMLElement&&e.target.matches('input,textarea,select'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys.add(e.key.toLowerCase());move();});
window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());});
document.querySelectorAll('[data-dir]').forEach(b=>{const d=b.dataset.dir;b.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(({up:'w',down:'s',left:'a',right:'d'})[d]);move();});for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>{keys.delete(({up:'w',down:'s',left:'a',right:'d'})[d]);});});
document.querySelector('#join').onclick=()=>send({type:'rename',name:nameEl.value.trim()||'Kaptan'});
function draw(){ctx.clearRect(0,0,1000,600);ctx.fillStyle='#12617b';ctx.fillRect(0,0,1000,600);ctx.strokeStyle='rgba(210,245,255,.13)';for(let y=35;y<600;y+=70){ctx.beginPath();for(let x=0;x<=1000;x+=10)ctx.lineTo(x,y+Math.sin(x/55+y/30)*5);ctx.stroke();}for(const p of players){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle||0);ctx.fillStyle=p.id===id?'#f4d06f':'#e9eef5';ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(13,13);ctx.lineTo(0,8);ctx.lineTo(-13,13);ctx.closePath();ctx.fill();ctx.strokeStyle='#152536';ctx.stroke();ctx.restore();ctx.fillStyle='#fff';ctx.font='13px system-ui';ctx.textAlign='center';ctx.fillText(p.name,p.x,p.y+30);}}
connect();setInterval(move,90);
</script></body></html>`;

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  const origin = req.headers.origin || "";
  const allowedOrigins = new Set(["https://an-old-longing-2014.vercel.app","https://anoldlonging2014.vercel.app"]);
  if (allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  }
  if (req.method === "OPTIONS") { res.writeHead(204).end(); return; }
  if (url.pathname === "/auth/bridge" && req.method === "POST") {
    if (!allowedOrigins.has(origin)) {
      res.writeHead(403, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok:false, error:"ORIGIN_NOT_ALLOWED" })); return;
    }
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      res.writeHead(503, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok:false, error:"AUTH_BRIDGE_NOT_CONFIGURED" })); return;
    }
    try {
      let raw = "";
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 16000) throw new Error("REQUEST_TOO_LARGE");
      }
      const body = JSON.parse(raw || "{}");
      const accessToken = typeof body.accessToken === "string" ? body.accessToken : "";
      if (!accessToken || accessToken.length > 12000) throw new Error("INVALID_ACCESS_TOKEN");
      const verified = await fetch(SUPABASE_URL + "/auth/v1/user", {
        headers: { apikey: SUPABASE_ANON_KEY, authorization: "Bearer " + accessToken }
      });
      if (!verified.ok) {
        res.writeHead(401, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok:false, error:"SUPABASE_SESSION_INVALID" })); return;
      }
      const user = await verified.json();
      if (!user || typeof user.id !== "string" || !user.id) throw new Error("INVALID_USER_RESPONSE");
      const rawName = user.user_metadata?.player_name;
      const fallback = typeof user.email === "string" ? user.email.split("@")[0] : "Kaptan";
      const name = String(rawName || fallback || "Kaptan").replace(/[^\\p{L}\\p{N}_ -]/gu, "").trim().slice(0,20) || "Kaptan";
      const token = randomBytes(32).toString("base64url");
      const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
      for (const [key, session] of authSessions) if (session.expiresAt <= Date.now()) authSessions.delete(key);
      authSessions.set(token, { userId:user.id, name, createdAt:Date.now(), expiresAt });
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control":"no-store" });
      res.end(JSON.stringify({ ok:true, token, name, expiresAt }));
    } catch (error) {
      const status = error.message === "REQUEST_TOO_LARGE" ? 413 : 400;
      res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control":"no-store" });
      res.end(JSON.stringify({ ok:false, error: status === 413 ? "REQUEST_TOO_LARGE" : "INVALID_REQUEST" }));
    }
    return;
  }

  if (url.pathname === "/world/maps" || url.pathname.startsWith("/world/maps/")) {
    try {
      const [index, layouts, islandDb] = await loadWorldData();
      if (url.pathname === "/world/maps") {
        res.writeHead(200, { "content-type":"application/json; charset=utf-8", "cache-control":"public, max-age=300" });
        res.end(JSON.stringify({ schemaVersion:1, count:index.length, maps:index }));
        return;
      }
      const mapName = decodeURIComponent(url.pathname.slice("/world/maps/".length));
      if (!/^(?:[1-9]|1[0-9]|20)-[1-4]$/.test(mapName) || !layouts.maps?.[mapName]) {
        res.writeHead(404, { "content-type":"application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok:false, error:"MAP_NOT_FOUND" }));
        return;
      }
      res.writeHead(200, { "content-type":"application/json; charset=utf-8", "cache-control":"public, max-age=300" });
      res.end(JSON.stringify({ ok:true, map:layouts.maps[mapName], islandDb }));
      return;
    } catch (error) {
      console.error("World data load failed:", error);
      res.writeHead(500, { "content-type":"application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok:false, error:"WORLD_DATA_UNAVAILABLE" }));
      return;
    }
  }
  if (url.pathname === "/prototype") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(prototypePage); return;
  }
  if (url.pathname === "/" || url.pathname === "/health") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok:true, service:"An Old Longing 2014 game server", mode:"playable-prototype", version:"legacy-bridge-0.8.0", legacyProtocolCompatible:false, supportedLegacyFrames:["ping","leaveSea","seaLaunch","move"], uptimeSeconds:Math.floor((Date.now()-startedAt)/1000) })); return;
  }
  if (url.pathname === "/status") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ online:true, playersOnline:players.size, maxPlayers:100, version:"legacy-bridge-0.8.0", maintenance:false, legacyProtocolCompatible:false, supportedLegacyFrames:["ping","leaveSea","seaLaunch","move"], unsupportedLegacyFeatures:["session-ticket-auth","stats","combat","inventory","account-session","persistence"] })); return;
  }
  if (url.pathname === "/ws-test") {
    res.writeHead(200, { "content-type":"text/html; charset=utf-8" });
    res.end('<!doctype html><meta charset="utf-8"><title>WebSocket test</title><h1>An Old Longing 2014</h1><pre id="o">Bağlanıyor…</pre><script>const o=document.querySelector("#o"),w=new WebSocket((location.protocol==="https:"?"wss://":"ws://")+location.host+"/ws");w.onopen=()=>w.send(JSON.stringify({type:"ping"}));w.onmessage=e=>o.textContent+= "\\n"+e.data;w.onerror=()=>o.textContent+="\\nBağlantı hatası";</script>'); return;
  }
  res.writeHead(404, { "content-type":"application/json" }); res.end(JSON.stringify({ok:false,error:"Not found"}));
});

const wss = new WebSocketServer({ noServer:true, maxPayload: 64 * 1024 });
server.on("upgrade",(request,socket,head)=>{
  const path=new URL(request.url||"/","http://localhost").pathname;
  if(path!=="/ws"&&path!=="/prototype-ws"){socket.write("HTTP/1.1 404 Not Found\r\n\r\n");socket.destroy();return;}
  wss.handleUpgrade(request,socket,head,ws=>{ws.protocolPath=path;wss.emit("connection",ws,request);});
});
function broadcast(){
  const state=JSON.stringify({type:"state",players:[...players.values()]});
  for(const p of players.values())if(p.ws.readyState===WebSocket.OPEN)p.ws.send(state);
}
wss.on("connection",(ws,request)=>{
  if(ws.protocolPath==="/ws"){
    const id=randomUUID();
    const player={id,x:500,y:300,moving:false,atSea:false,ws,name:"Kaptan"};
    legacyClients.add(ws);
    const sendLegacy=(message)=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(message));};
    const visiblePlayers=()=>[...legacyPlayers.values()].filter(p=>p.atSea);
    const snapshot=()=>({t:"snap",st:Date.now(),serverNow:Date.now(),ents:visiblePlayers().map(p=>({id:p.id,x:Math.round(p.x),y:Math.round(p.y),wx:Math.round(p.x),wy:Math.round(p.y),name:p.name,sprite:p.sprite||"ship_1",type:"ship",kind:"player",moving:!!p.moving,direction:0,healthBars:{hp:100,vp:100}}))});
    const broadcastLegacy=()=>{const frame=JSON.stringify(snapshot());for(const p of visiblePlayers())if(p.ws.readyState===WebSocket.OPEN)p.ws.send(frame);};
    const unsupported=(command)=>sendLegacy({t:"error",code:"FEATURE_NOT_IMPLEMENTED",command,msg:"Bu özellik henüz uygulanmadı. Oyun hesabı ve eski oyun protokolü henüz sunucuya bağlanmadı."});
    legacyPlayers.set(id,player);
    ws.on("close",()=>{legacyClients.delete(ws);legacyPlayers.delete(id);broadcastLegacy();});
    ws.on("error",()=>{legacyClients.delete(ws);legacyPlayers.delete(id);broadcastLegacy();});
    sendLegacy({t:"info",buildVersion:"aol2014-legacy-bridge-0.8.0",online:legacyPlayers.size,registered:0,maintenance:false});
    sendLegacy({t:"seaPresence",atSea:false});
    sendLegacy({type:"server.hello",game:"An Old Longing 2014",serverMode:"legacy-bridge-0.8.0",gameProtocolCompatible:false,
      supported:["ping","leaveSea","seaLaunch","move"],unsupported:["session-ticket-auth","stats","combat","inventory","account-session"]});
    ws.on("message",raw=>{
      let m;try{m=JSON.parse(raw.toString());}catch{sendLegacy({t:"error",code:"INVALID_JSON"});return;}
      if(!m||typeof m!=="object"||Array.isArray(m)){sendLegacy({t:"error",code:"INVALID_MESSAGE"});return;}
      if(m.t==="ping"||m.type==="ping"){sendLegacy({t:"pong",c:m.c??null,serverNow:Date.now()});return;}
      if(m.t==="resume"){
        const session=typeof m.token==="string"?authSessions.get(m.token):null;
        if(!session||session.expiresAt<=Date.now()){sendLegacy({t:"error",code:"SESSION_EXPIRED",msg:"Oturum sona erdi. Portaldan yeniden giriş yap."});return;}
        player.name=session.name;player.userId=session.userId;player.sessionToken=m.token;player.atSea=false;
        sendLegacy({t:"session",token:m.token});
        sendLegacy({t:"account",name:session.name,stats:{},since:session.createdAt});
        return;
      }
      if(m.t==="seaLaunch"){
        const session=player.sessionToken?authSessions.get(player.sessionToken):null;
        if(!session||session.expiresAt<=Date.now()){sendLegacy({t:"seaLaunch",ticket:null,error:"Oturum sona erdi. Portaldan yeniden giriş yap."});return;}
        sendLegacy({t:"seaLaunch",ticket:player.sessionToken});return;
      }
      if(m.t==="seaAuth"){
        const session=typeof m.ticket==="string"?authSessions.get(m.ticket):null;
        if(!session||session.expiresAt<=Date.now()){sendLegacy({t:"seaAuthResult",ok:false,error:"Oyun oturumu geçersiz veya süresi dolmuş."});return;}
        player.name=session.name;player.userId=session.userId;player.sessionToken=m.ticket;
        sendLegacy({t:"seaAuthResult",ok:true,name:session.name,token:m.ticket});return;
      }
      if(m.t==="login"||m.t==="register"){sendLegacy({t:"error",code:"USE_WEB_ACCOUNT",msg:"Hesabına /account/ sayfasından giriş yap. Ardından oyun portalına dön."});return;}
      if(m.t==="join"){
        const session=player.sessionToken?authSessions.get(player.sessionToken):null;
        if(!session||session.expiresAt<=Date.now()){sendLegacy({t:"error",code:"AUTH_REQUIRED",msg:"Oyuna girmek için önce doğrulanmış hesabınla giriş yap."});return;}
        (async()=>{
          try{
            const [index,layouts]=await loadWorldData();
            const requested=typeof m.map==="string"&&/^(?:[1-9]|1[0-9]|20)-[1-4]$/.test(m.map)?m.map:"1-1";
            const mapName=layouts.maps?.[requested]?requested:"1-1";
            const layout=layouts.maps?.[mapName];
            if(!layout)throw new Error("DEFAULT_MAP_UNAVAILABLE");
            const revision=createHash("sha256").update(JSON.stringify(layout)).digest("hex");
            player.name=session.name;
            player.userId=session.userId;
            player.atSea=true;
            player.map=mapName;
            player.sprite="ship_1";
            player.x=Math.round(layout.pxW*0.5);
            player.y=Math.round(layout.pxH*0.5);
            player.moving=false;
            const stats={
              level:1,alive:true,hp:100,maxHp:100,attacking:false,hunting:false,repairing:false,
              viewRangeBonus:0,activeSprite:"ship_1",clan:null,admin:false,adminAuthorized:false,
              respawnSecondsLeft:0,kraken:null,
              inv:{gold:0,pearls:0,mojo:0,crystal:0,elp:0,xp:0,hollow:0,emergency_repair:0}
            };
            const map={
              name:mapName,file:mapName,revision,fieldsW:layout.pxW,fieldsH:layout.pxH,
              guildIsland:null,neighbours:[],areaZones:[]
            };
            sendLegacy({t:"welcome",id:player.id,map,stats});
            sendLegacy({t:"stats",stats});
            sendLegacy(snapshot());
            broadcastLegacy();
          }catch(error){
            console.error("Legacy join failed:",error);
            sendLegacy({t:"error",code:"WORLD_DATA_UNAVAILABLE",msg:"Oyun haritası yüklenemedi. Lütfen tekrar dene."});
          }
        })();
        return;
      }
      if(m.t==="leaveSea"){player.atSea=false;player.moving=false;sendLegacy({t:"seaPresence",atSea:false});broadcastLegacy();return;}
      if(m.t==="seaLaunch"){sendLegacy({t:"seaPresence",atSea:false});sendLegacy({t:"error",code:"AUTH_REQUIRED",msg:"Denize açılmadan önce oyun hesabı doğrulanmalı."});return;}
      if(m.t==="move"){
        if(!player.atSea){unsupported("move:outside-sea");return;}
        const x=Number(m.x),y=Number(m.y);
        if(!Number.isFinite(x)||!Number.isFinite(y)){sendLegacy({t:"error",code:"INVALID_COORDINATES"});return;}
        player.x=Math.max(0,Math.min(10000,x));player.y=Math.max(0,Math.min(10000,y));player.moving=true;broadcastLegacy();return;
      }
      if(m.t==="target"||m.t==="attack"||m.t==="harpoon"||m.t==="selectHarpoon"){unsupported(m.t);return;}
      unsupported(typeof m.t==="string"?m.t:"unknown");
    });
    return;
  }
  const id=randomUUID();
  const player={id,name:"Kaptan",x:500+Math.random()*80-40,y:300+Math.random()*80-40,angle:0,ws};
  players.set(id,player);ws.send(JSON.stringify({type:"welcome",id}));broadcast();
  ws.on("message",raw=>{let m;try{m=JSON.parse(raw.toString());}catch{return;}
    if(m.type==="join"||m.type==="rename"){const name=String(m.name||"Kaptan").replace(/[<>\u0000-\u001f]/g,"").trim().slice(0,18);if(name)player.name=name;broadcast();return;}
    if(m.type==="move"){const dx=Math.max(-1,Math.min(1,Number(m.dx)||0)),dy=Math.max(-1,Math.min(1,Number(m.dy)||0));if(!dx&&!dy)return;const len=Math.hypot(dx,dy)||1;player.x=Math.max(24,Math.min(976,player.x+dx/len*7));player.y=Math.max(24,Math.min(576,player.y+dy/len*7));player.angle=Math.atan2(dy,dx)+Math.PI/2;broadcast();}
  });
  ws.on("close",()=>{players.delete(id);broadcast();});ws.on("error",()=>{players.delete(id);broadcast();});
});
server.listen(PORT,HOST,()=>console.log(`An Old Longing 2014 server listening on ${HOST}:${PORT}`));
