import { createRemoteJWKSet, jwtVerify } from "jose";

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);
const ALLOWED_EMAILS = new Set(["iamdark.ec@gmail.com"]);
const ALLOWED_ORIGINS = new Set([
  "https://corp360-admin-licencias.onrender.com",
  "https://ipe3ec.github.io",
  "http://127.0.0.1:8765",
  "http://localhost:8765",
]);

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Credentials": "true",
  };
}

async function authorize(request) {
  const header = request.headers.get("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new Error("Unauthorized");

  const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
    issuer: "https://securetoken.google.com/ipe3-engineering",
    audience: "ipe3-engineering",
  });
  if (
    payload.email_verified !== true
    || !ALLOWED_EMAILS.has(String(payload.email || "").toLowerCase())
  ) {
    throw new Error("Forbidden");
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.has(origin)) {
      return new Response(JSON.stringify({ error: "Forbidden origin." }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    try {
      await authorize(request);
    } catch {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
      });
    }

    const url = new URL(request.url);
    const target = new URL(url.pathname + url.search, "http://127.0.0.1:8765");
    const headers = new Headers(request.headers);
    headers.delete("host");
    const response = await env.NUCLEO_REALME.fetch(target.toString(), {
      method: request.method,
      headers,
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : request.body,
      redirect: "manual",
    });
    const responseHeaders = new Headers(response.headers);
    Object.entries(corsHeaders(origin)).forEach(([key, value]) =>
      responseHeaders.set(key, value),
    );
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  },
};
