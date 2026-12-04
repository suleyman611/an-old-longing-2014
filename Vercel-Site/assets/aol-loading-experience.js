(() => {
  if (window.__aolLoadingExperience) return;
  window.__aolLoadingExperience = true;
  const tips = [
    "Rotan ne kadar uzaksa, keşif o kadar büyüktür.",
    "Güçlü bir filo, açık denizlerde en büyük avantajındır.",
    "Güllelerini ve onarımlarını sefere çıkmadan kontrol et.",
    "Haritayı keşfet; her ada yeni bir maceranın kapısıdır.",
    "Dostlarınla bir filo kur ve denizlere birlikte hükmet.",
    "Tersanede gemini geliştir, savaşlara hazırlıklı çık.",
    "Pırıltıları toplarken çevrendeki tehlikelere dikkat et."
  ];
  const labels = {
    news:["Haberler","Yeni haberler ve duyurular hazırlanıyor"],
    ranking:["Sıralama","Kaptanların başarı listesi getiriliyor"],
    market:["Market","Market tezgâhları açılıyor"],
    shipyard:["Tersane","Gemiler ve donanımlar hazırlanıyor"],
    account:["Hesabım","Kaptan bilgilerin yükleniyor"],
    home:["Ana Sayfa","Limanın kapıları açılıyor"],
    map:["Dünya Haritası","Yeni rotalar ve adalar keşfediliyor"]
  };
  const style=document.createElement("style");
  style.textContent="#aol-transition-loader{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 42%,rgba(13,77,87,.88),rgba(3,18,29,.98) 68%),#061923;color:#f4e7c2;opacity:0;visibility:hidden;transition:opacity .24s ease,visibility .24s ease;font-family:Georgia,'Times New Roman',serif}#aol-transition-loader.is-visible{opacity:1;visibility:visible}#aol-transition-loader .aol-loader-card{width:min(90vw,620px);text-align:center;padding:34px 22px}#aol-transition-loader .aol-loader-emblem{width:92px;height:92px;margin:0 auto 18px;border:1px solid rgba(220,190,111,.6);border-radius:50%;display:grid;place-items:center;box-shadow:0 0 34px rgba(55,207,194,.18)}#aol-transition-loader .aol-loader-emblem img{width:64px;height:64px;object-fit:contain}#aol-transition-loader .aol-loader-brand{font-size:clamp(20px,4vw,31px);font-weight:bold;letter-spacing:.13em;text-shadow:0 2px 12px #000}#aol-transition-loader .aol-loader-title{margin-top:22px;font-size:clamp(17px,3vw,22px);letter-spacing:.08em;color:#b9eee5}#aol-transition-loader .aol-loader-sub{margin-top:10px;color:#a8c5c5;font:11px/1.6 Arial,sans-serif;letter-spacing:.19em;text-transform:uppercase}#aol-transition-loader .aol-loader-track{height:3px;width:min(310px,75vw);margin:24px auto 0;background:rgba(167,205,199,.18);overflow:hidden}#aol-transition-loader .aol-loader-track:after{content:'';display:block;width:42%;height:100%;background:linear-gradient(90deg,#54d5c9,#e7c77b);animation:aol-loader-progress 1.5s ease-in-out infinite alternate}#aol-transition-loader .aol-loader-tip{margin:34px auto 0;max-width:470px;color:#e5d7b4;font:13px/1.7 Georgia,serif}@keyframes aol-loader-progress{from{transform:translateX(-8%)}to{transform:translateX(155%)}}@media(prefers-reduced-motion:reduce){#aol-transition-loader .aol-loader-track:after{animation:none;width:65%}}";
  document.head.appendChild(style);
  const overlay=document.createElement("div");
  overlay.id="aol-transition-loader";overlay.setAttribute("role","status");overlay.setAttribute("aria-live","polite");
  overlay.innerHTML='<div class="aol-loader-card"><div class="aol-loader-emblem"><img src="/brand-mark.svg" alt=""></div><div class="aol-loader-brand">AN OLD LONGING 2014</div><div class="aol-loader-title"></div><div class="aol-loader-sub">Açık denizler hazırlanıyor</div><div class="aol-loader-track"></div><div class="aol-loader-tip"></div></div>';
  document.body.appendChild(overlay);
  const titleNode=overlay.querySelector(".aol-loader-title"),tipNode=overlay.querySelector(".aol-loader-tip");
  let hideTimer=0,tipIndex=Math.floor(Math.random()*tips.length);
  const show=(title,subtitle,duration=1700)=>{
    window.clearTimeout(hideTimer);titleNode.textContent=title||"Açık Denizler";
    overlay.querySelector(".aol-loader-sub").textContent=subtitle||"Yeni maceraya hazırlanılıyor";
    tipNode.textContent="KAPTANIN NOTU · "+tips[tipIndex++%tips.length];
    overlay.classList.add("is-visible");
    hideTimer=window.setTimeout(()=>overlay.classList.remove("is-visible"),duration);
  };
  const infer=(el)=>{
    const raw=(el.getAttribute("aria-label")||el.title||el.innerText||el.textContent||"").trim().toLocaleLowerCase("tr-TR");
    const href=el.getAttribute("href")||"",key=raw+" "+href.toLocaleLowerCase("tr-TR");
    if(/haber|duyuru|news/.test(key))return labels.news;
    if(/sıralama|şeref|ranking/.test(key))return labels.ranking;
    if(/market|mağaza|store/.test(key))return labels.market;
    if(/tersane|gemi|shipyard/.test(key))return labels.shipyard;
    if(/hesap|giriş|kayıt|account|login/.test(key))return labels.account;
    if(/harita|ada|köy|map|island|village/.test(key))return labels.map;
    if(/ana sayfa|home|liman/.test(key))return labels.home;
    return [raw||"Seçilen Bölüm","Seçtiğin bölüm hazırlanıyor"];
  };
  document.addEventListener("click",(event)=>{
    const target=event.target&&event.target.closest&&event.target.closest("a,button,[role='button'],[data-goto],[data-map-id],[data-worldmap-id]");
    if(!target||target.closest("#aol-transition-loader"))return;
    const href=target.getAttribute("href");
    if(href&&href.startsWith("http")&&new URL(href,location.href).origin!==location.origin)return;
    if(href&&(href.startsWith("#")||href.startsWith("javascript:"))&&!/map|köy|ada|world/i.test((target.innerText||"")+" "+href))return;
    const label=infer(target);
    const isMap=target.matches("[data-map-id],[data-worldmap-id]")||/harita|köy|ada|map|village/i.test((target.innerText||"")+" "+(href||""));
    show(label[0],label[1],isMap?2300:1500);
  },true);
  window.addEventListener("aol:loading",(event)=>{
    const d=event.detail||{};show(d.title||"Açık Denizler",d.subtitle||"Yeni maceraya hazırlanılıyor",d.duration||2200);
  });
})();