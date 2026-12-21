import { jwtVerify, createRemoteJWKSet } from "jose";

async function isAdmin(request, env) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || !env.CF_ACCESS_TEAM_DOMAIN || !env.ADMIN_EMAIL ||
      env.ADMIN_EMAIL === "REPLACE_WITH_YOUR_ADMIN_EMAIL") return false;
  try {
    const issuer = `https://${env.CF_ACCESS_TEAM_DOMAIN}`;
    const jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    const { payload } = await jwtVerify(token, jwks, { issuer });
    return typeof payload.email === "string" &&
      payload.email.toLowerCase() === env.ADMIN_EMAIL.toLowerCase();
  } catch {
    return false;
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

export default {
  async fetch(request, env) {
    if (!(await isAdmin(request, env))) {
      return new Response("Unauthorized", { status: 401, headers: { "Cache-Control": "no-store" } });
    }

    const url = new URL(request.url);
    if (url.pathname === "/api/products" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id,name,description,price_cents,category,stock,stock_unlimited,active,created_at FROM products ORDER BY created_at DESC"
      ).all();
      return json({ products: results || [] });
    }

    if (url.pathname === "/api/products" && request.method === "POST") {
      const body = await request.json().catch(() => null);
      if (!body || typeof body.name !== "string" || !body.name.trim() ||
          !Number.isInteger(body.price_cents) || body.price_cents < 0) {
        return json({ error: "Enter a product name and a valid price in cents." }, 400);
      }
      const id = crypto.randomUUID();
      await env.DB.prepare(
        "INSERT INTO products (id,name,description,price_cents,category,stock,stock_unlimited) VALUES (?,?,?,?,?,?,?)"
      ).bind(id, body.name.trim().slice(0,120), String(body.description || "").slice(0,3000),
        body.price_cents, String(body.category || "Digital").slice(0,80),
        Math.max(0, Math.floor(Number(body.stock) || 0)), body.stock_unlimited === false ? 0 : 1).run();
      return json({ ok: true, id }, 201);
    }

    if (url.pathname === "/api/orders" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id,reference,product_name,price_cents,customer_name,customer_email,customer_phone,note,status,created_at FROM orders ORDER BY created_at DESC LIMIT 100"
      ).all();
      return json({ orders: results || [] });
    }

    if (url.pathname.startsWith("/api/orders/") && request.method === "PATCH") {
      const id = decodeURIComponent(url.pathname.slice("/api/orders/".length));
      const body = await request.json().catch(() => null);
      const allowed = ["pending","processing","completed","cancelled"];
      if (!id || id.includes("/") || !body || !allowed.includes(body.status)) {
        return json({ error: "Invalid order status." }, 400);
      }
      const result = await env.DB.prepare(
        "UPDATE orders SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?"
      ).bind(body.status,id).run();
      if (!result.meta?.changes) return json({ error: "Order not found." }, 404);
      return json({ ok: true });
    }

    if (url.pathname.startsWith("/api/products/") && request.method === "DELETE") {
      const id = decodeURIComponent(url.pathname.slice("/api/products/".length));
      if (!id || id.includes("/")) return json({ error: "Invalid product ID" }, 400);
      await env.DB.prepare(
        "UPDATE products SET active=0, updated_at=CURRENT_TIMESTAMP WHERE id=?"
      ).bind(id).run();
      return json({ ok: true });
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "Not found" }, 404);
    return env.ASSETS.fetch(request);
  }
};
