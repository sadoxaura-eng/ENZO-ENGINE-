import { jwtVerify, createRemoteJWKSet } from "jose";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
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
  if (!token || !env.CF_ACCESS_TEAM_DOMAIN || !env.ADMIN_EMAIL) return null;
  try {
    const issuer = `https://${env.CF_ACCESS_TEAM_DOMAIN}`;
    const JWKS = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    const { payload } = await jwtVerify(token, JWKS, { issuer });
    if (typeof payload.email !== "string") return null;
    const email = payload.email.toLowerCase();
    if (email === env.ADMIN_EMAIL.toLowerCase()) return { email, role: "owner", permissions: ["*"] };
    const record = await env.DB.prepare("SELECT role,permissions,active FROM admin_members WHERE email=?").bind(email).first();
    if (!record || !record.active) return null;
    let permissions = [];
    try { permissions = JSON.parse(record.permissions || "[]"); } catch {}
    return { email, role: record.role, permissions };
  } catch { return null; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    // Google OpenID Connect authentication for public storefront members.
    const cookieValue = (name) => {
      const item = (request.headers.get("Cookie") || "").split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
      return item ? item.slice(name.length + 1) : "";
    };
    const randomToken = (bytes = 32) => {
      const data = crypto.getRandomValues(new Uint8Array(bytes));
      return Array.from(data, b => b.toString(16).padStart(2, "0")).join("");
    };
    const sha256 = async (value) => {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
      return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    };
    const googleRedirectUri = "https://enzo-engine.sadoxaura.workers.dev/api/auth/google/callback";

    if (url.pathname === "/api/auth/google/start" && request.method === "GET") {
      if (!env.GOOGLE_CLIENT_ID) return json({ error: "Google sign-in is not configured yet." }, 503);
      const state = randomToken(24);
      const nonce = randomToken(24);
      const google = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      google.search = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        redirect_uri: googleRedirectUri,
        response_type: "code",
        scope: "openid email profile",
        state,
        nonce,
        prompt: "select_account"
      }).toString();
      const headers = new Headers({ "Location": google.toString(), "Cache-Control": "no-store" });
      headers.append("Set-Cookie", "enzo_oauth_state=" + state + "; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=600");
      headers.append("Set-Cookie", "enzo_oauth_nonce=" + nonce + "; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=600");
      return new Response(null, { status: 302, headers });
    }

    if (url.pathname === "/api/auth/google/callback" && request.method === "GET") {
      const fail = (reason) => Response.redirect("https://enzo-engine.sadoxaura.workers.dev/login.html?auth_error=" + encodeURIComponent(reason), 302);
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const savedState = cookieValue("enzo_oauth_state");
      const nonce = cookieValue("enzo_oauth_nonce");
      if (url.searchParams.has("error") || !code || !state || !savedState || state !== savedState || !nonce) return fail("cancelled_or_invalid_state");
      if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return fail("google_not_configured");
      try {
        const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            code,
            client_id: env.GOOGLE_CLIENT_ID,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            redirect_uri: googleRedirectUri,
            grant_type: "authorization_code"
          })
        });
        const tokens = await tokenResponse.json();
        if (!tokenResponse.ok || !tokens.id_token) {
          const detail = String(tokens.error || "unknown") + (tokens.error_description ? ": " + String(tokens.error_description) : "");
          return Response.redirect("https://enzo-engine.sadoxaura.workers.dev/login.html?auth_error=" + encodeURIComponent("token_exchange_failed:" + detail.slice(0,240)), 302);
        }
        const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
        const { payload } = await jwtVerify(tokens.id_token, JWKS, {
          issuer: ["https://accounts.google.com", "accounts.google.com"],
          audience: env.GOOGLE_CLIENT_ID
        });
        if (payload.nonce !== nonce || !payload.sub || !payload.email || payload.email_verified !== true) return fail("google_identity_not_verified");
        const googleId = String(payload.sub);
        const email = String(payload.email).toLowerCase();
        const name = String(payload.name || email.split("@")[0]).slice(0, 120);
        const avatar = typeof payload.picture === "string" ? payload.picture.slice(0, 1000) : "";
        const userId = crypto.randomUUID();
        await env.DB.prepare(
          "INSERT INTO users (id,google_sub,email,name,avatar_url) VALUES (?,?,?,?,?) ON CONFLICT(google_sub) DO UPDATE SET email=excluded.email,name=excluded.name,avatar_url=excluded.avatar_url,updated_at=CURRENT_TIMESTAMP"
        ).bind(userId, googleId, email, name, avatar).run();
        const user = await env.DB.prepare("SELECT id FROM users WHERE google_sub=?").bind(googleId).first();
        const session = randomToken(32);
        const sessionHash = await sha256(session);
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
        await env.DB.prepare("INSERT INTO sessions (id,user_id,token_hash,expires_at) VALUES (?,?,?,?)")
          .bind(crypto.randomUUID(), user.id, sessionHash, expiresAt).run();
        const headers = new Headers({
          "Location": "https://enzo-engine.sadoxaura.workers.dev/login.html?auth=success",
          "Cache-Control": "no-store"
        });
        headers.append("Set-Cookie", "__Host-enzo_session=" + session + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000");
        headers.append("Set-Cookie", "enzo_oauth_state=; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
        headers.append("Set-Cookie", "enzo_oauth_nonce=; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
        return new Response(null, { status: 302, headers });
      } catch {
        return fail("google_signin_failed");
      }
    }

    const facebookRedirectUri = "https://enzo-engine.sadoxaura.workers.dev/api/auth/facebook/callback";

    if (url.pathname === "/api/auth/facebook/start" && request.method === "GET") {
      if (!env.FACEBOOK_APP_ID || !env.FACEBOOK_APP_SECRET) return json({ error: "Facebook sign-in is not configured yet." }, 503);
      const state = randomToken(24);
      const facebook = new URL("https://www.facebook.com/v27.0/dialog/oauth");
      facebook.search = new URLSearchParams({
        client_id: env.FACEBOOK_APP_ID,
        redirect_uri: facebookRedirectUri,
        response_type: "code",
        scope: "public_profile,email",
        state
      }).toString();
      const headers = new Headers({ "Location": facebook.toString(), "Cache-Control": "no-store" });
      headers.append("Set-Cookie", "enzo_fb_state=" + state + "; Path=/api/auth/facebook; HttpOnly; Secure; SameSite=Lax; Max-Age=600");
      return new Response(null, { status: 302, headers });
    }

    if (url.pathname === "/api/auth/facebook/callback" && request.method === "GET") {
      const fail = (reason) => Response.redirect("https://enzo-engine.sadoxaura.workers.dev/login.html?auth_error=" + encodeURIComponent(reason), 302);
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const savedState = cookieValue("enzo_fb_state");
      if (url.searchParams.has("error") || !code || !state || !savedState || state !== savedState) return fail("facebook_cancelled_or_invalid_state");
      if (!env.FACEBOOK_APP_ID || !env.FACEBOOK_APP_SECRET) return fail("facebook_not_configured");
      try {
        const tokenUrl = new URL("https://graph.facebook.com/v27.0/oauth/access_token");
        tokenUrl.search = new URLSearchParams({
          client_id: env.FACEBOOK_APP_ID,
          client_secret: env.FACEBOOK_APP_SECRET,
          redirect_uri: facebookRedirectUri,
          code
        }).toString();
        const tokenResponse = await fetch(tokenUrl.toString(), { headers: { "Accept": "application/json" } });
        const tokens = await tokenResponse.json();
        if (!tokenResponse.ok || !tokens.access_token) return fail("facebook_token_exchange_failed");
        const profileUrl = new URL("https://graph.facebook.com/me");
        profileUrl.search = new URLSearchParams({ fields: "id,name,email,picture.type(large)", access_token: tokens.access_token }).toString();
        const profileResponse = await fetch(profileUrl.toString(), { headers: { "Accept": "application/json" } });
        const profile = await profileResponse.json();
        if (!profileResponse.ok || !profile.id) return fail("facebook_profile_failed");
        const facebookId = String(profile.id);
        const suppliedEmail = typeof profile.email === "string" ? profile.email.trim().toLowerCase() : "";
        const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(suppliedEmail);
        // Facebook may omit email even when the account has one. Keep the account
        // keyed by Facebook ID and use a non-deliverable internal placeholder.
        const email = hasValidEmail ? suppliedEmail : "facebook-" + facebookId + "@users.enzo.invalid";
        const name = String(profile.name || (hasValidEmail ? suppliedEmail.split("@")[0] : "Facebook User")).slice(0, 120);
        const avatar = typeof profile.picture?.data?.url === "string" ? profile.picture.data.url.slice(0, 1000) : "";
        let user = await env.DB.prepare("SELECT id FROM users WHERE facebook_id=?").bind(facebookId).first();
        if (user) {
          if (hasValidEmail) {
            const existingEmail = await env.DB.prepare("SELECT id FROM users WHERE email=? AND id<>?").bind(email, user.id).first();
            if (existingEmail) return fail("facebook_email_already_registered");
          }
          await env.DB.prepare("UPDATE users SET email=?,name=?,avatar_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=?")
            .bind(email, name, avatar, user.id).run();
        } else {
          if (hasValidEmail) {
            const existingEmail = await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first();
            if (existingEmail) return fail("facebook_email_already_registered");
          }
          const userId = crypto.randomUUID();
          await env.DB.prepare("INSERT INTO users (id,google_sub,facebook_id,email,name,avatar_url) VALUES (?,?,?,?,?,?)")
            .bind(userId, "facebook:" + facebookId, facebookId, email, name, avatar).run();
          user = { id: userId };
        }
        const session = randomToken(32);
        const sessionHash = await sha256(session);
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
        await env.DB.prepare("INSERT INTO sessions (id,user_id,token_hash,expires_at) VALUES (?,?,?,?)")
          .bind(crypto.randomUUID(), user.id, sessionHash, expiresAt).run();
        const headers = new Headers({ "Location": "https://enzo-engine.sadoxaura.workers.dev/login.html?auth=facebook_success", "Cache-Control": "no-store" });
        headers.append("Set-Cookie", "__Host-enzo_session=" + session + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000");
        headers.append("Set-Cookie", "enzo_fb_state=; Path=/api/auth/facebook; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
        return new Response(null, { status: 302, headers });
      } catch {
        return fail("facebook_signin_failed");
      }
    }

    const getSessionUser = async () => {
      const token = cookieValue("__Host-enzo_session");
      if (!token) return null;
      const tokenHash = await sha256(token);
      return await env.DB.prepare(
        "SELECT u.id,u.email,u.name,u.avatar_url,u.preferred_language,u.password_hash,u.google_sub,u.facebook_id FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP LIMIT 1"
      ).bind(tokenHash).first();
    };

    if (url.pathname === "/api/auth/account" && request.method === "GET") {
      try {
        const user = await getSessionUser();
        if (!user) return json({ error: "Authentication required." }, 401);
        return json({ user: { id: user.id, email: user.email, name: user.name, avatar_url: user.avatar_url, preferred_language: user.preferred_language || "en", has_password: Boolean(user.password_hash), google_connected: Boolean(user.google_sub && !String(user.google_sub).startsWith("facebook:")), facebook_connected: Boolean(user.facebook_id) } });
      } catch {
        return json({ error: "Unable to load account settings." }, 503);
      }
    }

    if (url.pathname === "/api/auth/account" && request.method === "PATCH") {
      try {
        const user = await getSessionUser();
        if (!user) return json({ error: "Authentication required." }, 401);
        const body = await request.json().catch(() => null);
        if (!body || (body.name !== undefined && (typeof body.name !== "string" || !body.name.trim() || body.name.trim().length > 120)) ||
            (body.preferred_language !== undefined && !["en","ar","fr","es","hi","tr","zh","pt","id","ru"].includes(body.preferred_language))) {
          return json({ error: "Invalid account settings." }, 400);
        }
        const name = body.name === undefined ? user.name : body.name.trim();
        const language = body.preferred_language === undefined ? (user.preferred_language || "en") : body.preferred_language;
        await env.DB.prepare("UPDATE users SET name=?,preferred_language=?,updated_at=CURRENT_TIMESTAMP WHERE id=?")
          .bind(name, language, user.id).run();
        return json({ ok: true, user: { name, preferred_language: language } });
      } catch {
        return json({ error: "Unable to save account settings." }, 503);
      }
    }

    if (url.pathname === "/api/auth/password" && request.method === "POST") {
      try {
        const user = await getSessionUser();
        if (!user) return json({ error: "Authentication required." }, 401);
        const body = await request.json().catch(() => null);
        if (!body || typeof body.password !== "string" || body.password.length < 10 || body.password.length > 128 ||
            typeof body.confirm_password !== "string" || body.password !== body.confirm_password) {
          return json({ error: "Password must be 10–128 characters and both entries must match." }, 400);
        }
        const toHex = (bytes) => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("");
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(body.password), "PBKDF2", false, ["deriveBits"]);
        const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256" }, material, 256);
        const encoded = "pbkdf2$210000$" + toHex(salt) + "$" + toHex(bits);
        await env.DB.prepare("UPDATE users SET password_hash=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(encoded, user.id).run();
        return json({ ok: true, message: "Password saved. Google sign-in remains available." });
      } catch {
        return json({ error: "Unable to update password." }, 503);
      }
    }

    if (url.pathname === "/api/auth/me" && request.method === "GET") {
      const token = cookieValue("__Host-enzo_session");
      if (!token) return json({ user: null });
      const tokenHash = await sha256(token);
      const user = await env.DB.prepare(
        "SELECT u.id,u.email,u.name,u.avatar_url FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP LIMIT 1"
      ).bind(tokenHash).first();
      return json({ user: user || null });
    }

    if (url.pathname === "/api/auth/logout" && request.method === "POST") {
      const token = cookieValue("__Host-enzo_session");
      if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(token)).run();
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json", "Set-Cookie": "__Host-enzo_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0", ...cors, "Cache-Control": "no-store" }
      });
    }

    if (url.pathname === "/api/analytics/stats" && request.method === "GET") {
      try {
        const [stats, registrations] = await Promise.all([
          env.DB.prepare("SELECT COUNT(*) AS visits, COUNT(DISTINCT visitor_hash) AS visitors FROM site_analytics WHERE viewed_at >= datetime('now','-24 hours')").first(),
          env.DB.prepare("SELECT COUNT(*) AS total FROM users WHERE created_at >= datetime('now','-24 hours')").first()
        ]);
        return json({ visits: Number(stats?.visits || 0), visitors: Number(stats?.visitors || 0), registrations: Number(registrations?.total || 0), period_hours: 24 });
      } catch {
        return json({ error: "Analytics temporarily unavailable." }, 503);
      }
    }

    if (url.pathname === "/api/analytics/visit" && request.method === "POST") {
      try {
        const body = await request.json().catch(() => ({}));
        const page = typeof body.path === "string" && body.path.startsWith("/") ? body.path.slice(0,240) : "/";
        const rawVisitor = cookieValue("enzo_visitor") || randomToken(24);
        const visitorHash = await sha256(rawVisitor);
        await env.DB.prepare("INSERT INTO site_analytics (id,visitor_hash,page_path) VALUES (?,?,?)")
          .bind(crypto.randomUUID(), visitorHash, page).run();
        const headers = new Headers({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        if (!cookieValue("enzo_visitor")) headers.append("Set-Cookie", "enzo_visitor="+rawVisitor+"; Path=/; Max-Age=31536000; Secure; SameSite=Lax");
        return new Response(JSON.stringify({ ok: true }), { headers });
      } catch {
        return json({ error: "Analytics temporarily unavailable." }, 503);
      }
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      try {
        await env.DB.prepare("SELECT 1").first();
        return json({ ok: true, database: "connected", service: "ENZO ENGINE X" });
      } catch {
        return json({ ok: false, database: "unavailable" }, 503);
      }
    }

    if (url.pathname === "/api/drops" && request.method === "GET") {
      try {
        const {results}=await env.DB.prepare("SELECT id,title,subtitle,description,image_url,release_at,expires_at FROM enzo_drops WHERE active=1 AND (release_at IS NULL OR julianday(release_at)<=julianday('now')) AND (expires_at IS NULL OR julianday(expires_at)>julianday('now')) ORDER BY release_at DESC").all();
        return json({drops:results||[]});
      } catch { return json({drops:[]}); }
    }

    if (url.pathname === "/api/site-settings" && request.method === "GET") {
      try {
        const {results}=await env.DB.prepare("SELECT setting_key,setting_value FROM site_settings").all();
        const settings={}; for (const row of (results||[])) { try { settings[row.setting_key]=JSON.parse(row.setting_value); } catch { settings[row.setting_key]=row.setting_value; } }
        return json({settings});
      } catch { return json({settings:{}}); }
    }

    if (url.pathname === "/api/products" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id,name,description,price_cents,category,image_key,stock,stock_unlimited,release_at,expires_at FROM products WHERE active=1 AND (release_at IS NULL OR julianday(release_at)<=julianday('now')) AND (expires_at IS NULL OR julianday(expires_at)>julianday('now')) ORDER BY created_at DESC"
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
      const actor = await requireAdmin(request, env);
      if (!actor) return json({ error: "Unauthorized" }, 401);
      const path = url.pathname;
      const permission = path.includes("/admin-members") || path.includes("/admin-audit") ? "admins" :
        path.includes("/products") ? "products" : path.includes("/orders") ? "orders" :
        path.includes("/users") ? "customers" : path.includes("/drops") ? "drops" :
        path.includes("/settings") ? "store" : "overview";
      if (actor.role !== "owner" && !actor.permissions.includes("*") && !actor.permissions.includes(permission)) {
        return json({ error: "You do not have permission to perform this action." }, 403);
      }
      const audit = async (action, target = "") => {
        try { await env.DB.prepare("INSERT INTO admin_audit (id,actor_email,action,target,ip_address) VALUES (?,?,?,?,?)")
          .bind(crypto.randomUUID(), actor.email, action, String(target).slice(0,180), request.headers.get("CF-Connecting-IP") || "").run(); } catch {}
      };

      if (path === "/api/admin/admin-members" && request.method === "GET") {
        const {results}=await env.DB.prepare("SELECT email,role,permissions,active,created_at,updated_at FROM admin_members ORDER BY created_at DESC").all();
        return json({members:results||[], current:actor});
      }
      if (path === "/api/admin/admin-members" && request.method === "POST") {
        if (actor.role !== "owner") return json({error:"Only the owner can add administrators."},403);
        const b=await request.json().catch(()=>null);
        const email=String(b?.email||"").trim().toLowerCase();
        const roles=["manager","editor","support","analyst"];
        const validPermissions=["overview","products","orders","customers","drops","store","admins"];
        const permissions=Array.isArray(b?.permissions)?[...new Set(b.permissions.filter(x=>validPermissions.includes(x)))]:[];
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email===String(env.ADMIN_EMAIL).toLowerCase()||!roles.includes(b?.role)) return json({error:"Enter a valid email and role."},400);
        await env.DB.prepare("INSERT INTO admin_members (email,role,permissions,active) VALUES (?,?,?,1) ON CONFLICT(email) DO UPDATE SET role=excluded.role,permissions=excluded.permissions,active=1,updated_at=CURRENT_TIMESTAMP")
          .bind(email,b.role,JSON.stringify(permissions)).run();
        await audit("admin_member_saved",email);
        return json({ok:true});
      }
      if (path.startsWith("/api/admin/admin-members/") && request.method === "PATCH") {
        if (actor.role !== "owner") return json({error:"Only the owner can change administrator access."},403);
        const email=decodeURIComponent(path.slice("/api/admin/admin-members/".length)).toLowerCase();
        const b=await request.json().catch(()=>null);
        if(!email||!b||!["manager","editor","support","analyst"].includes(b.role)) return json({error:"Invalid administrator update."},400);
        const validPermissions=["overview","products","orders","customers","drops","store","admins"];
        const permissions=Array.isArray(b.permissions)?[...new Set(b.permissions.filter(x=>validPermissions.includes(x)))]:[];
        await env.DB.prepare("UPDATE admin_members SET role=?,permissions=?,active=?,updated_at=CURRENT_TIMESTAMP WHERE email=?")
          .bind(b.role,JSON.stringify(permissions),b.active===false?0:1,email).run();
        await audit("admin_member_updated",email);
        return json({ok:true});
      }
      if (path === "/api/admin/admin-audit" && request.method === "GET") {
        const {results}=await env.DB.prepare("SELECT actor_email,action,target,ip_address,created_at FROM admin_audit ORDER BY created_at DESC LIMIT 250").all();
        return json({events:results||[]});
      }

      if (url.pathname === "/api/admin/drops" && request.method === "GET") {
        const {results}=await env.DB.prepare("SELECT * FROM enzo_drops ORDER BY created_at DESC").all();
        return json({drops:results||[]});
      }
      if (url.pathname === "/api/admin/drops" && request.method === "POST") {
        const b=await request.json().catch(()=>null);
        if(!b||typeof b.title!=="string"||!b.title.trim()) return json({error:"Drop title is required."},400);
        const id=crypto.randomUUID();
        await env.DB.prepare("INSERT INTO enzo_drops (id,title,subtitle,description,image_url,release_at,expires_at,active) VALUES (?,?,?,?,?,?,?,?)")
          .bind(id,b.title.trim().slice(0,120),String(b.subtitle||"").slice(0,180),String(b.description||"").slice(0,3000),String(b.image_url||"").slice(0,1000),b.release_at||null,b.expires_at||null,b.active===false?0:1).run();
        await audit("drop_created",id);
        return json({ok:true,id},201);
      }
      if (url.pathname.startsWith("/api/admin/drops/") && request.method === "PATCH") {
        const id=decodeURIComponent(url.pathname.slice("/api/admin/drops/".length));
        const b=await request.json().catch(()=>null);
        if(!id||id.includes("/")||!b) return json({error:"Invalid drop update."},400);
        const fields=["title","subtitle","description","image_url","release_at","expires_at","active"].filter(k=>Object.prototype.hasOwnProperty.call(b,k));
        if(!fields.length) return json({error:"No fields to update."},400);
        if(b.title!==undefined&&(!String(b.title).trim()||String(b.title).length>120)) return json({error:"Invalid drop title."},400);
        const vals=fields.map(k=>k==="active"?(b[k]?1:0):b[k]);
        await env.DB.prepare("UPDATE enzo_drops SET "+fields.map(k=>k+"=?").join(",")+",updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(...vals,id).run();
        await audit("drop_updated",id);
        return json({ok:true});
      }
      if (url.pathname.startsWith("/api/admin/drops/") && request.method === "DELETE") {
        const id=decodeURIComponent(url.pathname.slice("/api/admin/drops/".length));
        await env.DB.prepare("UPDATE enzo_drops SET active=0,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
        await audit("drop_archived",id);
        return json({ok:true});
      }

      if (url.pathname === "/api/admin/settings" && request.method === "GET") {
        const {results}=await env.DB.prepare("SELECT setting_key,setting_value FROM site_settings ORDER BY setting_key").all();
        const settings={}; for (const row of (results||[])) { try { settings[row.setting_key]=JSON.parse(row.setting_value); } catch { settings[row.setting_key]=row.setting_value; } }
        return json({settings});
      }
      if (url.pathname === "/api/admin/settings" && request.method === "PUT") {
        const body=await request.json().catch(()=>null);
        if(!body || typeof body!=="object" || Array.isArray(body)) return json({error:"Invalid settings."},400);
        const allowed=["hero_title","hero_subtitle","hero_image","announcement","accent_color","background_color","support_text","hero_eyebrow","hero_cta","collection_label","featured_title","feature1_title","feature1_text","feature3_title","feature3_text","support_title","support_caption","footer_text","telegram_channel_url","telegram_profile_url","language_overrides","store_layout","custom_sections"];
        for(const key of allowed) if(Object.prototype.hasOwnProperty.call(body,key)) {
          const value=String(body[key]??"").slice(0,2000);
          await env.DB.prepare("INSERT INTO site_settings (setting_key,setting_value,updated_at) VALUES (?,?,CURRENT_TIMESTAMP) ON CONFLICT(setting_key) DO UPDATE SET setting_value=excluded.setting_value,updated_at=CURRENT_TIMESTAMP").bind(key,JSON.stringify(value)).run();
        }
        await audit("store_settings_updated","site_settings");
        return json({ok:true});
      }

      if (url.pathname === "/api/admin/dashboard" && request.method === "GET") {
        try {
          const [p,o,u,registrationsToday] = await Promise.all([
            env.DB.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN active=1 THEN 1 ELSE 0 END) AS active FROM products").first(),
            env.DB.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) AS pending, SUM(CASE WHEN status='completed' THEN price_cents ELSE 0 END) AS completed_value FROM orders").first(),
            env.DB.prepare("SELECT COUNT(*) AS total FROM users").first(),
            env.DB.prepare("SELECT COUNT(*) AS total FROM users WHERE date(created_at)=date('now')").first()
          ]);
          let analytics={visits:0,unique_visitors:0,today:0,last_7_days:0,this_month:0,registrations_today:registrationsToday?.total||0,days:[]};
          try {
            const [visits,uniqueVisitors,today,last7,month,visitsByDay] = await Promise.all([
              env.DB.prepare("SELECT COUNT(*) AS total FROM site_analytics").first(),
              env.DB.prepare("SELECT COUNT(DISTINCT visitor_hash) AS total FROM site_analytics").first(),
              env.DB.prepare("SELECT COUNT(*) AS total FROM site_analytics WHERE date(viewed_at)=date('now')").first(),
              env.DB.prepare("SELECT COUNT(*) AS total FROM site_analytics WHERE viewed_at>=datetime('now','-6 days')").first(),
              env.DB.prepare("SELECT COUNT(*) AS total FROM site_analytics WHERE date(viewed_at)>=date('now','start of month')").first(),
              env.DB.prepare("SELECT date(viewed_at) AS day,COUNT(*) AS views,COUNT(DISTINCT visitor_hash) AS visitors FROM site_analytics WHERE viewed_at>=datetime('now','-6 days') GROUP BY date(viewed_at) ORDER BY day ASC").all()
            ]);
            analytics={...analytics,visits:visits?.total||0,unique_visitors:uniqueVisitors?.total||0,today:today?.total||0,last_7_days:last7?.total||0,this_month:month?.total||0,days:visitsByDay?.results||[]};
          } catch {}
          return json({ products:p || {}, orders:o || {}, users:u || {}, analytics });
        } catch { return json({ error:"Dashboard data unavailable. Check database migrations." },503); }
      }

      if (url.pathname === "/api/admin/products" && request.method === "GET") {
        try {
          const { results } = await env.DB.prepare("SELECT id,name,description,price_cents,category,image_key,stock,stock_unlimited,active,release_at,expires_at,created_at,updated_at FROM products ORDER BY created_at DESC").all();
          return json({ products:results || [] });
        } catch { return json({ error:"Product date fields are not installed. Apply the admin migration first." },503); }
      }

      if (url.pathname.startsWith("/api/admin/products/") && request.method === "PATCH") {
        const id = decodeURIComponent(url.pathname.slice("/api/admin/products/".length));
        const body = await request.json().catch(() => null);
        if (!id || id.includes("/") || !body || typeof body !== "object") return json({error:"Invalid product update."},400);
        const current = await env.DB.prepare("SELECT id FROM products WHERE id=?").bind(id).first();
        if (!current) return json({error:"Product not found."},404);
        const allowed = ["name","description","price_cents","category","image_key","stock","stock_unlimited","active","release_at","expires_at"];
        const fields = allowed.filter(k => Object.prototype.hasOwnProperty.call(body,k));
        if (!fields.length) return json({error:"No editable fields supplied."},400);
        if (body.name !== undefined && (typeof body.name !== "string" || !body.name.trim() || body.name.trim().length>120)) return json({error:"Invalid product name."},400);
        if (body.price_cents !== undefined && (!Number.isInteger(body.price_cents) || body.price_cents<0)) return json({error:"Invalid price."},400);
        if (body.stock !== undefined && (!Number.isInteger(body.stock) || body.stock<0)) return json({error:"Invalid stock."},400);
        if (body.active !== undefined && ![0,1,true,false].includes(body.active)) return json({error:"Invalid visibility."},400);
        if (body.stock_unlimited !== undefined && ![0,1,true,false].includes(body.stock_unlimited)) return json({error:"Invalid stock mode."},400);
        for (const k of ["release_at","expires_at"]) if (body[k] !== undefined && body[k] !== null && (typeof body[k] !== "string" || (body[k] && Number.isNaN(Date.parse(body[k]))))) return json({error:"Invalid product date."},400);
        const values = fields.map(k => {
          const v=body[k];
          if (k==="name") return v.trim().slice(0,120);
          if (k==="description") return String(v||"").slice(0,3000);
          if (k==="category") return String(v||"Digital").slice(0,80);
          if (k==="image_key") return v===null ? null : String(v).slice(0,1000);
          if (k==="active" || k==="stock_unlimited") return v ? 1 : 0;
          return v;
        });
        const sql = "UPDATE products SET "+fields.map(k=>k+"=?").join(",")+",updated_at=CURRENT_TIMESTAMP WHERE id=?";
        await env.DB.prepare(sql).bind(...values,id).run();
        await audit("product_updated",id);
        return json({ok:true});
      }

      if (url.pathname === "/api/admin/users" && request.method === "GET") {
        try {
          const {results}=await env.DB.prepare("SELECT id,email,name,avatar_url,preferred_language,created_at,updated_at FROM users ORDER BY created_at DESC LIMIT 200").all();
          return json({users:results||[]});
        } catch { return json({error:"Unable to load users."},503); }
      }

      if (url.pathname === "/api/admin/products" && request.method === "POST") {
        const body = await request.json().catch(() => null);
        if (!body || typeof body.name !== "string" || !body.name.trim() ||
            !Number.isInteger(body.price_cents) || body.price_cents < 0) {
          return json({ error: "Invalid product data" }, 400);
        }
        const id = crypto.randomUUID();
        await env.DB.prepare(
          "INSERT INTO products (id,name,description,price_cents,category,image_key,stock,stock_unlimited,active,release_at,expires_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)"
        ).bind(id, body.name.trim().slice(0,120), String(body.description || "").slice(0,3000),
          body.price_cents, String(body.category || "Digital").slice(0,80), body.image_key ? String(body.image_key).slice(0,1000) : null,
          Math.max(0, Math.floor(Number(body.stock) || 0)), body.stock_unlimited === false ? 0 : 1,
          body.active === false ? 0 : 1, body.release_at || null, body.expires_at || null).run();
        await audit("product_created",id);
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
        await audit("order_status_changed",id+":"+body.status);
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
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get("Content-Type") || "";
    if (request.method === "GET" && contentType.includes("text/html") && !url.pathname.startsWith("/admin")) {
      return new HTMLRewriter().on("body", {
        element(element) {
          element.append('<script>fetch("/api/analytics/visit",{method:"POST",credentials:"same-origin",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({path:location.pathname})}).catch(()=>{});</script>', { html: true });
        }
      }).transform(assetResponse);
    }
    return assetResponse;
  }
};
