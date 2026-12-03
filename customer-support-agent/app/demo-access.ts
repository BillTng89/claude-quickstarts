import { timingSafeEqual } from "node:crypto";

const requestsPerMinute = 20;
const windowMs = 60_000;
let windowStart = 0;
let requests = 0;

export function authorizeDemoRequest(request: Request): Response | null {
  const secret = process.env.DEMO_ACCESS_TOKEN;
  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) {
    return Response.json({ error: "Demo access is not configured" }, { status: 503 });
  }

  const match = /^Bearer ([a-f0-9]{64})$/i.exec(request.headers.get("authorization") ?? "");
  if (!match || !timingSafeEqual(Buffer.from(match[1], "hex"), Buffer.from(secret, "hex"))) {
    return Response.json({ error: "Unauthorized" }, {
      status: 401,
      headers: { "WWW-Authenticate": 'Bearer realm="Claude demo"' },
    });
  }

  const now = Date.now();
  if (now - windowStart >= windowMs) {
    windowStart = now;
    requests = 0;
  }
  if (requests >= requestsPerMinute) {
    return Response.json({ error: "Too many requests" }, {
      status: 429,
      headers: { "Retry-After": String(Math.ceil((windowStart + windowMs - now) / 1000)) },
    });
  }

  requests++;
  return null;
}
