/* Isolated local playground. It never connects to the live game transport. */
const params = new URLSearchParams(location.search);
if (params.get("local") === "1") startLocalPlayground();

async function startLocalPlayground() {
  const [{ LocalCombatEngine }, maps, layouts] = await Promise.all([
    import("/game/local-combat-engine.js"),
    fetch("/map/maps.json").then(r => { if (!r.ok) throw Error("Harita kataloğu yüklenemedi"); return r.json(); }),
    fetch("/map/procedural-maps.json").then(r => { if (!r.ok) throw Error("Harita yerleşimleri yüklenemedi"); return r.json(); })
  ]);
  const byName = Object.fromEntries(maps.map(m => [m.name, m]));
  const neighbors = name => {
    const [x,y] = name.split("-").map(Number);
    return maps.filter(m => {
      const [a,b] = m.name.split("-").map(Number);
      return Math.abs(a-x) + Math.abs(b-y) === 1;
    }).map(m => m.name);
  };
  const demoStats = { maxHp:100, speed:9, attackRange:520, damage:25, attackCooldown:650, pickupRange:115, repairPerSecond:8 };
  const monsters = {
    scout: { stats: { maxHp:25, speed:0, attackRange:150, damage:4, attackCooldown:1600, aggressionRange:420, lootTableId:"demo" } },
    raider: { stats: { maxHp:50, speed:0, attackRange:180, damage:7, attackCooldown:1800, aggressionRange:500, lootTableId:"demo" } }
  };
  const engine = new LocalCombatEngine({
    ships:{demo_sloop:{stats:demoStats}},
    monsters,
    maps:Object.fromEntries(maps.map(m=>[m.name,{...m,adjacentMapIds:neighbors(m.name)}])),
    lootTables:{demo:{rewards:[{rewardId:"gold",amount:25}],sparkles:[{rewardId:"gold",amount:25}]}},
    abilities:{repair:{target:"self",heal:20,cooldown:5000}}
  });
  engine.setMap("1-1");
  const player = engine.spawnPlayer({id:"local-captain",catalogId:"demo_sloop",mapId:"1-1",x:2048,y:2048,team:"captain",local:true,name:"Senin Gemin"});
  let monsterSequence=0, selectedTarget=null, kills=0, gold=0, frame=0;
  function spawnMonster(kind="scout",x=2440,y=2048) {
    const id="local-npc-"+(++monsterSequence);
    return engine.spawnMonster({id,catalogId:kind,mapId:engine.activeMap,x,y,team:"npc",name:kind==="raider"?"Yağmacı NPC":"Keşif NPC"});
  }
  spawnMonster("scout",2440,2048); spawnMonster("raider",2740,2380);
  const style=document.createElement("style");
  style.textContent=`
  #local-playground{position:fixed;z-index:999999;right:14px;bottom:14px;width:min(720px,calc(100vw - 28px));max-height:calc(100vh - 28px);overflow:auto;background:#071b27f5;color:#eff8f4;border:1px solid #43b9ad;border-radius:13px;box-shadow:0 16px 60px #000c;font:13px/1.45 system-ui,sans-serif}
  #local-playground *{box-sizing:border-box}#lp-head{display:flex;justify-content:space-between;align-items:center;padding:10px 13px;background:#103541;cursor:move;position:sticky;top:0;z-index:2}
  #lp-head strong{color:#9af0df}#lp-head button,#local-playground button,#local-playground select{border:1px solid #35636a;background:#123b47;color:#e9f7f1;border-radius:6px;padding:7px 10px;cursor:pointer}
  #lp-warning{padding:7px 12px;background:#533a19;color:#ffe0a4;font-size:11px}
  #lp-stats{display:flex;flex-wrap:wrap;gap:8px;padding:9px 12px}#lp-stats span{background:#10313d;border:1px solid #24515a;border-radius:6px;padding:5px 8px}
  #lp-world{display:block;width:calc(100% - 24px);height:300px;margin:0 12px;background:#0b3440;border:1px solid #24515a;border-radius:8px;touch-action:manipulation}
  #lp-controls{display:flex;flex-wrap:wrap;gap:7px;padding:10px 12px;align-items:center}#lp-controls label{color:#9db9b8}#lp-log{margin:0 12px 12px;padding:8px 10px;min-height:55px;max-height:90px;overflow:auto;background:#06141d;border:1px solid #1c414a;border-radius:7px;color:#c5d9d4;font-size:11px}
  #lp-help{padding:0 12px 11px;color:#9db9b8;font-size:11px}@media(max-width:600px){#local-playground{right:6px;bottom:6px;width:calc(100vw - 12px);max-height:70vh}#lp-world{height:220px}}
  `;
  document.head.append(style);
  const root=document.createElement("section");root.id="local-playground";
  root.innerHTML=`
    <div id="lp-head"><strong>YEREL OYUN TESTİ · SUNUCUYA BAĞLI DEĞİL</strong><button id="lp-close" type="button">Kapat</button></div>
    <div id="lp-warning">Bu panel bağımsız simülasyondur. Gerçek oyun hesabı, ekonomi, sunucu veya canlı oyuncularla veri paylaşmaz.</div>
    <div id="lp-stats"><span id="lp-map">Harita: 1-1</span><span id="lp-hp">DP: 100/100</span><span id="lp-kills">NPC: 0</span><span id="lp-gold">Yerel ganimet: 0</span><span id="lp-pos">X: 2048 · Y: 2048</span></div>
    <canvas id="lp-world" width="900" height="520" aria-label="Yerel test deniz haritası"></canvas>
    <div id="lp-controls">
      <button id="lp-attack">Hedefe ateş et</button><button id="lp-target">Yakındaki NPC'yi seç</button><button id="lp-loot">Yakındaki ganimeti topla</button><button id="lp-repair">Tamir et</button>
      <label for="lp-map-select">Komşu harita:</label><select id="lp-map-select"></select><button id="lp-transfer">Geçiş yap</button>
    </div>
    <div id="lp-help">Hareket: WASD veya ok tuşları. Fareyle haritaya tıklayarak rotanı belirle. NPC'ye tıkla, hedef seç ve ateş et. Pencereyi başlığından sürükleyebilir veya Alt + ok tuşlarıyla taşıyabilirsin.</div>
    <div id="lp-log" role="status" aria-live="polite">Yerel test başladı. Gemi hareketini klavye veya fareyle dene.</div>`;
  document.body.append(root);
  const $=id=>root.querySelector("#"+id), canvas=$("lp-world"), ctx=canvas.getContext("2d");
  const log=(message)=>{const line=document.createElement("div");line.textContent=message;$("lp-log").prepend(line);};
  function refresh(){
    const p=engine.getEntity(player.id);
    $("lp-map").textContent="Harita: "+p.mapId;
    $("lp-hp").textContent="DP: "+p.hp+"/"+p.maxHp;
    $("lp-kills").textContent="NPC: "+kills;
    $("lp-gold").textContent="Yerel ganimet: "+gold;
    $("lp-pos").textContent="X: "+Math.round(p.x)+" · Y: "+Math.round(p.y);
    $("lp-map-select").innerHTML=neighbors(p.mapId).map(n=>'<option value="'+n+'">'+n+'</option>').join("")||'<option value="">Komşu harita yok</option>';
  }
  function draw(){
    if(!root.isConnected)return;
    frame++; if(frame%8===0) engine.tick(250);
    const p=engine.getEntity(player.id), layout=layouts.maps[p.mapId], w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);ctx.fillStyle="#0a3944";ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="#4bb5a355";ctx.lineWidth=1;
    for(let x=0;x<w;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
    for(let y=0;y<h;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
    const sx=w/(layout?.pxW||4096),sy=h/(layout?.pxH||4096);
    for(const island of layout?.editorVisuals||[]){
      const x=island.x*sx,y=island.y*sy,rx=Math.max(13,(island.width||250)*island.scale*sx*.48),ry=Math.max(10,(island.height||180)*island.scale*sy*.48);
      ctx.save();ctx.translate(x,y);ctx.rotate((island.rotation||0)*Math.PI/180);ctx.fillStyle="#637e5d";ctx.strokeStyle="#d3bd82";ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
    }
    for(const e of engine.listEntities({mapId:p.mapId,aliveOnly:true})){
      const x=e.x*sx,y=e.y*sy;
      if(e.kind==="player"){
        ctx.save();ctx.translate(x,y);ctx.rotate(-Math.PI/2);ctx.fillStyle="#f3d18a";ctx.strokeStyle="#fff1c9";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,15);ctx.lineTo(0,9);ctx.lineTo(-13,15);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
      }else{
        ctx.fillStyle=e.id===selectedTarget?"#ffdf77":"#ed806c";ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff";ctx.font="11px sans-serif";ctx.fillText(e.name,x+14,y+4);
      }
    }
    for(const s of engine.sparkles.values()){if(s.mapId!==p.mapId)continue;ctx.fillStyle="#ffe28b";ctx.beginPath();ctx.arc(s.x*sx,s.y*sy,6,0,Math.PI*2);ctx.fill();ctx.fillRect(s.x*sx-1,s.y*sy-10,2,20)}
    ctx.fillStyle="#d3f5eb";ctx.font="12px sans-serif";ctx.fillText(p.mapId,12,20);
    refresh();requestAnimationFrame(draw);
  }
  function move(dx,dy){const p=engine.getEntity(player.id);engine.move(player.id,Math.max(0,Math.min(4096,p.x+dx)),Math.max(0,Math.min(4096,p.y+dy)));}
  function chooseTarget(){
    const p=engine.getEntity(player.id);
    const candidates=engine.listEntities({mapId:p.mapId,aliveOnly:true}).filter(e=>e.kind==="monster").sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
    if(!candidates.length){log("Bu haritada canlı NPC yok.");selectedTarget=null;return}
    selectedTarget=candidates[0].id;engine.selectTarget(player.id,selectedTarget);log(candidates[0].name+" hedef seçildi.");
  }
  $("lp-target").addEventListener("click",chooseTarget);
  $("lp-attack").addEventListener("click",()=>{
    try{if(!selectedTarget)chooseTarget();if(!selectedTarget)return;engine.attack(player.id,selectedTarget);const target=engine.getEntity(selectedTarget);if(!target?.alive){kills++;selectedTarget=null;log("NPC batırıldı. Yerel ganimet oluşturuldu.");}else log("Top atışı yapıldı.");}
    catch(e){log("Atış yapılamadı: "+e.message)}refresh();
  });
  $("lp-loot").addEventListener("click",()=>{
    const p=engine.getEntity(player.id),item=[...engine.sparkles.values()].find(s=>s.mapId===p.mapId&&Math.hypot(s.x-p.x,s.y-p.y)<=p.stats.pickupRange);
    if(!item){log("Toplanacak ganimet yakınında değil.");return}
    try{const reward=engine.collectSparkle(player.id,item.id);gold+=reward.amount;log("Yerel ganimet toplandı: "+reward.amount+" altın.");}catch(e){log(e.message)}
  });
  $("lp-repair").addEventListener("click",()=>{try{const amount=engine.repair(player.id);log("Gemi "+amount+" DP tamir edildi.");}catch(e){log(e.message)}});
  $("lp-transfer").addEventListener("click",()=>{
    const destination=$("lp-map-select").value;if(!destination)return;
    try{engine.transferMap(player.id,destination,{x:2048,y:2048});selectedTarget=null;spawnMonster("scout",2450,2048);log(destination+" haritasına geçildi.");}catch(e){log("Harita geçişi başarısız: "+e.message)}
  });
  canvas.addEventListener("click",event=>{
    const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width*4096,y=(event.clientY-rect.top)/rect.height*4096;
    const hit=engine.listEntities({aliveOnly:true}).filter(e=>e.kind==="monster").find(e=>Math.hypot(e.x-x,e.y-y)<100);
    if(hit){selectedTarget=hit.id;engine.selectTarget(player.id,hit.id);log(hit.name+" seçildi.");}
    else {engine.move(player.id,x,y);log("Gemi yeni koordinata taşındı.");}
  });
  const keys=new Set(),ignored="INPUT,SELECT,TEXTAREA,BUTTON";
  window.addEventListener("keydown",event=>{
    if(!root.isConnected||ignored.split(",").includes(event.target?.tagName))return;
    const key=event.key.toLowerCase(),step=key.startsWith("arrow")?44:44;
    if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(key)){
      event.preventDefault();keys.add(key);
    }
  });
  window.addEventListener("keyup",event=>keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur",()=>keys.clear());
  window.addEventListener("keydown",event=>{
    if(!root.isConnected||!event.altKey||!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key))return;
    event.preventDefault();
    const step=18;
    const right=parseFloat(getComputedStyle(root).right)||0;
    const bottom=parseFloat(getComputedStyle(root).bottom)||0;
    if(event.key==="ArrowLeft")root.style.right=Math.max(0,right+step)+"px";
    if(event.key==="ArrowRight")root.style.right=Math.max(0,right-step)+"px";
    if(event.key==="ArrowUp")root.style.bottom=Math.max(0,bottom-step)+"px";
    if(event.key==="ArrowDown")root.style.bottom=Math.max(0,bottom-step)+"px";
  });
  const loop=()=>{let dx=0,dy=0;if(keys.has("w")||keys.has("arrowup"))dy-=44;if(keys.has("s")||keys.has("arrowdown"))dy+=44;if(keys.has("a")||keys.has("arrowleft"))dx-=44;if(keys.has("d")||keys.has("arrowright"))dx+=44;if(dx||dy)move(dx,dy);setTimeout(loop,90)};loop();
  $("lp-close").addEventListener("click",()=>{root.remove();style.remove();keys.clear();});
  // Drag the test window by its title bar; no browser APIs or production HUD hooks are touched.
  let drag=null;$("lp-head").addEventListener("pointerdown",event=>{if(event.target.closest("button"))return;drag={x:event.clientX,y:event.clientY,right:parseFloat(getComputedStyle(root).right),bottom:parseFloat(getComputedStyle(root).bottom)};$("lp-head").setPointerCapture(event.pointerId)});
  $("lp-head").addEventListener("pointermove",event=>{if(!drag)return;root.style.right=Math.max(0,drag.right-(event.clientX-drag.x))+"px";root.style.bottom=Math.max(0,drag.bottom-(event.clientY-drag.y))+"px"});
  $("lp-head").addEventListener("pointerup",()=>drag=null);$("lp-head").addEventListener("pointercancel",()=>drag=null);
  engine.addEventListener("entity:sunk",event=>{if(event.detail.entityId!==player.id)log("NPC yenildi.");});
  engine.addEventListener("loot:awarded",()=>log("Yerel ganimet tablosu çalıştı."));
  draw();
}
