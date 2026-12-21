// Public sign-in endpoint. The service key is only used for a restricted RPC.
const base = Deno.env.get("SUPABASE_URL")!;
const admin = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default
  || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const client = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}").default
  || Deno.env.get("SUPABASE_ANON_KEY")!;
const headers = {
  "Access-Control-Allow-Origin": "https://m1ra-zhao.github.io",
  "Access-Control-Allow-Headers": "apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};
const fail = (status = 401) => Response.json({ error: "Sign-in failed" }, { status, headers });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST") return fail(405);
  if (!req.headers.get("content-type")?.startsWith("application/json")
      || Number(req.headers.get("content-length")) > 2048) return fail(400);
  try {
    const { username, password } = await req.json();
    if (typeof username !== "string" || !/^[a-z0-9_]{3,24}$/.test(username)
        || typeof password !== "string" || !password || password.length > 256) return fail();
    const lookup = await fetch(base + "/rest/v1/rpc/cq_login_email", {
      method: "POST", headers: {
        "Content-Type": "application/json", apikey: admin,
        ...(admin.startsWith("sb_secret_") ? {} : { Authorization: "Bearer " + admin }),
      }, body: JSON.stringify({ handle: username }),
    });
    if (!lookup.ok) return fail(503);
    const email = await lookup.json();
    const login = await fetch(base + "/auth/v1/token?grant_type=password", {
      method: "POST", headers: { "Content-Type": "application/json", apikey: client },
      body: JSON.stringify({ email: email || "nobody-" + crypto.randomUUID() + "@example.invalid", password }),
    });
    if (!login.ok || !email) return fail(login.status === 429 ? 429 : 401);
    const { access_token, refresh_token } = await login.json();
    if (!access_token || !refresh_token) return fail(503);
    return Response.json({ access_token, refresh_token }, { headers });
  } catch {
    return fail(503);
  }
});
