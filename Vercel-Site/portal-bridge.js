(() => {
  "use strict";

  // Shared entry points between the captain portal (/home/) and the sea client (/play/).
  // The portal already owns its full page system; this bridge only routes into existing
  // game-window controls and never fabricates a second copy of those windows.
  const path = window.location.pathname.replace(/\\/+$/, "") || "/";
  if (path !== "/play") return;

  const controls = {
    map: "#btn-map",
    navigation: "#btn-nav",
    bonusmaps: "#btn-bonusmaps",
    fleet: "#btn-guild",
    guild: "#btn-guild",
    ships: "#btn-ships",
    market: "#btn-market",
    quests: "#btn-quests",
    ranking: "#btn-ranking",
    crew: "#btn-crew",
    options: '[data-sea-control="options"]'
  };

  const requested = new URLSearchParams(window.location.search).get("portal");
  const selector = requested && controls[requested.toLowerCase()];
  if (!selector) return;

  let attempts = 0;
  const openExistingWindow = () => {
    const hud = document.getElementById("hud");
    const control = document.querySelector(selector);
    if (hud && !hud.hidden && control && !control.disabled) {
      control.click();
      return true;
    }
    return false;
  };

  if (openExistingWindow()) return;
  const observer = new MutationObserver(() => {
    if (openExistingWindow()) observer.disconnect();
  });
  const hud = document.getElementById("hud");
  if (hud) observer.observe(hud, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
  const retry = window.setInterval(() => {
    attempts += 1;
    if (openExistingWindow() || attempts >= 40) {
      window.clearInterval(retry);
      observer.disconnect();
    }
  }, 250);
})();
