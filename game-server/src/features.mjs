const disabled = Object.freeze({
  payments: false,
  store: false,
  vip: false,
  gameProtocol: false
});

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(payload));
}

/**
 * Safe feature gate. No payment provider is configured and no client input
 * can enable a feature. Returns true when this module handled the request.
 */
export async function handleFeatureRequest(req, res, url) {
  if (url.pathname === "/api/features" && req.method === "GET") {
    sendJson(res, 200, { features: disabled });
    return true;
  }

  if (url.pathname === "/api/payments/status" && req.method === "GET") {
    sendJson(res, 200, { enabled: false, providerConfigured: false, status: "disabled" });
    return true;
  }

  if (url.pathname === "/api/payments/checkout" && req.method === "POST") {
    sendJson(res, 503, {
      error: "PAYMENT_PROVIDER_NOT_CONFIGURED",
      message: "Ödeme sistemi henüz etkinleştirilmedi."
    });
    return true;
  }

  if (url.pathname.startsWith("/api/store") || url.pathname.startsWith("/api/vip")) {
    sendJson(res, 404, { error: "FEATURE_DISABLED" });
    return true;
  }

  return false;
}
