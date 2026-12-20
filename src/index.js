import { jwtVerify, createRemoteJWKSet } from "jose";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,CF-Access-Jwt-Assertion"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cors }
  });
}

async function requireAdmin(request, env) {
  const token = request.headers.get("CF-Access-Jwt-Assertion");
  if (!token || !env.CF_ACCESS_TEAM_DOMAIN || !env.ADMIN_EMAIL) return false;
  try {
    const issuer = `https://${env.CF_ACCESS_TEAM_DOMAIN}`;
    const JWKS = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    const { payload } = await jwtVerify(token, JWKS, { issuer });
    return payload.email === env.ADMIN_EMAIL;
  } catch {
    return false;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    if (url.pathname === "/api/health" && request.method === "GET") {
      try {
        await env.DB.prepare("SELECT 1").first();
        return json({ ok: true, database: "connected", service: "ENZO ENGINE X" });
      } catch {
        return json({ ok: false, database: "unavailable" }, 503);
      }
    }

    if (url.pathname === "/api/products" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id,name,description,price_cents,category,image_key,stock FROM products WHERE active=1 ORDER BY created_at DESC"
      ).all();
      return json({ products: results || [] });
    }

    if (url.pathname.startsWith("/api/admin/")) {
      if (!(await requireAdmin(request, env))) return json({ error: "Unauthorized" }, 401);

      if (url.pathname === "/api/admin/products" && request.method === "POST") {
        const body = await request.json().catch(() => null);
        if (!body || !body.name || !Number.isInteger(body.price_cents) || body.price_cents < 0) {
          return json({ error: "Invalid product data" }, 400);
        }
        const id = crypto.randomUUID();
        await env.DB.prepare(
          "INSERT INTO products (id,name,description,price_cents,category,stock) VALUES (?,?,?,?,?,?)"
        ).bind(id, String(body.name).slice(0,120), String(body.description || "").slice(0,3000),
          body.price_cents, String(body.category || "Digital").slice(0,80),
          Math.max(0, Number(body.stock) || 0)).run();
        return json({ ok: true, id }, 201);
      }

      if (url.pathname.startsWith("/api/admin/products/") && request.method === "DELETE") {
        const id = url.pathname.split("/").pop();
        await env.DB.prepare("UPDATE products SET active=0, updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
        return json({ ok: true });
      }
      return json({ error: "Not found" }, 404);
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "Not found" }, 404);
    return env.ASSETS.fetch(request);
  }
};