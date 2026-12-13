import { HttpError, auth, fail, readBody } from "./lib.js";
import { publicRoutes, serveMedia } from "./public.js";
import { memberRoutes } from "./members.js";
import { engageRoutes } from "./engage.js";
import { adminRoutes } from "./admin.js";

// Tiny router: patterns like "/api/members/:id/decision" and a trailing "/*" wildcard.
const routes = [...publicRoutes, ...memberRoutes, ...engageRoutes, ...adminRoutes].map(([method, pattern, handler]) => ({
  method, handler, parts: pattern.split("/"),
}));
function match(route, method, pathname) {
  if (route.method !== method) return null;
  const parts = pathname.split("/");
  const params = {};
  for (let i = 0; i < route.parts.length; i++) {
    const want = route.parts[i];
    if (want === "*") return params;
    if (parts[i] === undefined) return null;
    if (want.startsWith(":")) { if (!parts[i]) return null; params[want.slice(1)] = decodeURIComponent(parts[i]); }
    else if (want !== parts[i]) return null;
  }
  return parts.length === route.parts.length ? params : null;
}

// Content-Security-Policy: only our own scripts plus Razorpay checkout; Google Fonts; map embeds; images from anywhere over https.
// If you add another external script, font, map or widget, add its host here or the browser will block it.
const CSP = [
  "default-src 'self'", "script-src 'self' https://checkout.razorpay.com", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:", "img-src 'self' data: blob: https:", "connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com",
  "frame-src https://www.openstreetmap.org https://www.google.com https://maps.google.com https://api.razorpay.com https://checkout.razorpay.com",
  "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
].join("; ");
const SECURITY_HEADERS = {
  "content-security-policy": CSP,
  "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(self), microphone=(), geolocation=()",
};

async function handle(request, env) {
  const url = new URL(request.url);
  const method = request.method === "HEAD" ? "GET" : request.method;
  // CSRF defence for cookie-authenticated writes: the browser must say the request came from our own origin.
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const origin = request.headers.get("origin");
    if (origin && origin !== url.origin) return fail("Cross-site requests are not allowed.", 403);
  }
  if (url.pathname.startsWith("/media/")) return serveMedia(env, url.pathname);
  if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
  for (const route of routes) {
    const params = match(route, method, url.pathname);
    if (!params) continue;
    const actor = await auth(request, env);
    return route.handler({ request, env, url, params, actor, body: () => readBody(request) });
  }
  return fail("API route not found.", 404);
}

export default {
  async fetch(request, env) {
    try {
      const response = await handle(request, env);
      const out = new Response(response.body, response);
      for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!out.headers.has(k)) out.headers.set(k, v);
      return out;
    } catch (error) {
      if (error instanceof HttpError) return fail(error.message, error.status);
      console.error("KSMA API error", error?.stack || error?.message || error);
      return fail("The service could not complete this request.", 500);
    }
  },
};
