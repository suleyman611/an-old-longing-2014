import { timingSafeEqual } from "node:crypto";

const features = Object.freeze({
  payments: false,
  store: false,
  vip: false,
  gameProtocol: process.env.GAME_PROTOCOL_READY === "true"
});

function authorized(req) {
  const configured = process.env.ADMIN_TOKEN || "";
  const supplied = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!configured || !supplied) return false;
  const a = Buffer.from(configured);
  const b = Buffer.from(supplied);
  return a.length === b.length && timingSafeEqual(a, b);
}

function send(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Pragma": "no-cache",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(body));
}

export function handleAdminRequest(req, res, url, getStatus) {
  if (!url.pathname.startsWith("/api/admin/")) return false;
  if (!authorized(req)) {
    send(res, 401, { error: "ADMIN_AUTH_REQUIRED" });
    return true;
  }
  if (url.pathname === "/api/admin/status" && req.method === "GET") {
    const status = getStatus();
    send(res, 200, {
      ...status,
      features,
      admin: { authenticated: true, mode: "read-only" }
    });
    return true;
  }
  send(res, 404, { error: "ADMIN_ROUTE_NOT_FOUND" });
  return true;
}
