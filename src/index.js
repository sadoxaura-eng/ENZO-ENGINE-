import { jwtVerify, createRemoteJWKSet } from "jose";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,CF-Access-Jwt-Assertion"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cors, "Cache-Control": "no-store" }
  });
}

async function requireAdmin(request, env) {
  const token = request.headers.get("CF-Access-Jwt-Assertion");
  if (!token || !env.CF_ACCESS_TEAM_DOMAIN || !env.ADMIN_EMAIL) return false;
  try {
    const issuer = `https://${env.CF_ACCESS_TEAM_DOMAIN}`;
    const JWKS = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    const { payload } = await jwtVerify(token, JWKS, { issuer });
    return typeof payload.email === "string" &&
      payload.email.toLowerCase() === env.ADMIN_EMAIL.toLowerCase();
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
        "SELECT id,name,description,price_cents,category,image_key,stock,stock_unlimited FROM products WHERE active=1 ORDER BY created_at DESC"
      ).all();
      return json({ products: results || [] });
    }

    if (url.pathname === "/api/orders" && request.method === "POST") {
      const body = await request.json().catch(() => null);
      if (!body || typeof body.product_id !== "string" ||
          typeof body.customer_name !== "string" || !body.customer_name.trim() ||
          typeof body.customer_email !== "string" ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.customer_email.trim())) {
        return json({ error: "Please provide a product, your name and a valid email." }, 400);
      }
      const product = await env.DB.prepare(
        "SELECT id,name,price_cents,stock,stock_unlimited FROM products WHERE id=? AND active=1"
      ).bind(body.product_id).first();
      if (!product) return json({ error: "This product is no longer available." }, 404);

      const name = body.customer_name.trim().slice(0,100);
      const email = body.customer_email.trim().toLowerCase().slice(0,190);
      const phone = String(body.customer_phone || "").trim().slice(0,40);
      const note = String(body.note || "").trim().slice(0,1000);
      // Limited stock is reserved atomically; unlimited products bypass the counter.
      let stockReserved = false;
      if (product.stock_unlimited !== 1) {
        if (product.stock <= 0) return json({ error: "This product is out of stock." }, 409);
        const reservation = await env.DB.prepare(
          "UPDATE products SET stock=stock-1, updated_at=CURRENT_TIMESTAMP WHERE id=? AND active=1 AND stock>0"
        ).bind(product.id).run();
        if (!reservation.meta?.changes) return json({ error: "This product is out of stock." }, 409);
        stockReserved = true;
      }
      const id = crypto.randomUUID();
      const reference = "EE-" + crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();
      try {
        await env.DB.prepare(
          "INSERT INTO orders (id,reference,product_id,product_name,price_cents,customer_name,customer_email,customer_phone,note,status) VALUES (?,?,?,?,?,?,?,?,?,'pending')"
        ).bind(id,reference,product.id,product.name,product.price_cents,name,email,phone,note).run();
      } catch (error) {
        if (stockReserved) {
          await env.DB.prepare("UPDATE products SET stock=stock+1, updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(product.id).run();
        }
        throw error;
      }
      return json({ ok: true, reference }, 201);
    }

    if (url.pathname === "/api/orders/track" && request.method === "GET") {
      const reference = (url.searchParams.get("reference") || "").trim().toUpperCase();
      const email = (url.searchParams.get("email") || "").trim().toLowerCase();

      if (reference.length < 4 || reference.length > 64 ||
          email.length > 254 ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return json({ error: "Please provide a valid order reference and email." }, 400);
      }

      try {
        const order = await env.DB.prepare(
          "SELECT reference,product_name,price_cents,status,created_at FROM orders WHERE reference=? AND customer_email=? LIMIT 1"
        ).bind(reference, email).first();

        if (!order) return json({ error: "Order not found." }, 404);
        return json({ order });
      } catch {
        return json({ error: "Unable to track this order right now." }, 503);
      }
    }

    if (url.pathname.startsWith("/api/admin/")) {
      if (!(await requireAdmin(request, env))) return json({ error: "Unauthorized" }, 401);

      if (url.pathname === "/api/admin/products" && request.method === "POST") {
        const body = await request.json().catch(() => null);
        if (!body || typeof body.name !== "string" || !body.name.trim() ||
            !Number.isInteger(body.price_cents) || body.price_cents < 0) {
          return json({ error: "Invalid product data" }, 400);
        }
        const id = crypto.randomUUID();
        await env.DB.prepare(
          "INSERT INTO products (id,name,description,price_cents,category,stock,stock_unlimited) VALUES (?,?,?,?,?,?,?)"
        ).bind(id, body.name.trim().slice(0,120), String(body.description || "").slice(0,3000),
          body.price_cents, String(body.category || "Digital").slice(0,80),
          Math.max(0, Math.floor(Number(body.stock) || 0)), body.stock_unlimited === false ? 0 : 1).run();
        return json({ ok: true, id }, 201);
      }

      if (url.pathname === "/api/admin/orders" && request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT id,reference,product_name,price_cents,customer_name,customer_email,customer_phone,note,status,created_at FROM orders ORDER BY created_at DESC LIMIT 100"
        ).all();
        return json({ orders: results || [] });
      }

      if (url.pathname.startsWith("/api/admin/orders/") && request.method === "PATCH") {
        const id = decodeURIComponent(url.pathname.slice("/api/admin/orders/".length));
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
