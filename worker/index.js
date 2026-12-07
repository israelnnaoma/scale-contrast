/* ui farm audit proxy (Cloudflare Worker).
   Holds the PageSpeed Insights key as a Cloudflare secret (any name, PSI_KEY preferred) so it never reaches the browser.
   - Only answers requests from the ui farm site (checked by the Origin header).
   - Reuses a result for the same page and device for one hour, to save quota.
   - Never echoes the key back in a response.
   Request: GET /?url=https://example.com&strategy=desktop|mobile */

const ALLOWED_ORIGINS = ["https://israelnnaoma.github.io"];
const PSI = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
const CACHE_SECONDS = 3600;

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin") || "";
    const allowed = ALLOWED_ORIGINS.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": allowed ? origin : ALLOWED_ORIGINS[0],
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      Vary: "Origin",
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "GET") return json({ error: { message: "Method not allowed." } }, 405, cors);
    if (!allowed) return json({ error: { message: "This endpoint only serves the ui farm site." } }, 403, cors);

    const params = new URL(request.url).searchParams;
    const strategy = params.get("strategy") === "mobile" ? "mobile" : "desktop";
    let href;
    try {
      const target = new URL(params.get("url") || "");
      if (!/^https?:$/.test(target.protocol)) throw new Error("bad protocol");
      href = target.href;
    } catch {
      return json({ error: { message: "Give a full public web address, like https://example.com" } }, 400, cors);
    }
    // The key may be saved under PSI_KEY or another name; take the first secret that looks like a Google key.
    const key = [env.PSI_KEY, env["ui-farm-key"], ...Object.values(env)]
      .map((v) => (typeof v === "string" ? v.trim() : ""))
      .find((v) => /^AIza[0-9A-Za-z_-]{20,}$/.test(v));
    if (!key) {
      const names = Object.keys(env).join(", ") || "none";
      return json({ error: { message: `The audit server has no API key set. Secret names found: ${names}.` } }, 500, cors);
    }

    const cache = caches.default;
    const cacheKey = new Request(`https://ui-farm-audit.cache/?url=${encodeURIComponent(href)}&strategy=${strategy}`);
    const hit = await cache.match(cacheKey);
    if (hit) {
      const res = new Response(hit.body, hit);
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      res.headers.set("X-Cache", "HIT");
      return res;
    }

    const api = new URL(PSI);
    api.searchParams.set("url", href);
    api.searchParams.set("category", "ACCESSIBILITY");
    api.searchParams.set("strategy", strategy);
    api.searchParams.set("locale", "en");
    api.searchParams.set("key", key);

    const upstream = await fetch(api.toString());
    const body = (await upstream.text()).split(key).join("[key]");
    const res = new Response(body, {
      status: upstream.status,
      headers: { ...cors, "Content-Type": "application/json", "Cache-Control": `public, max-age=${CACHE_SECONDS}` },
    });
    if (upstream.ok) ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return res;
  },
};

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { ...headers, "Content-Type": "application/json" } });
}
