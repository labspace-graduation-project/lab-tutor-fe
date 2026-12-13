import type { NextRequest } from "next/server";

// Only FastAPI's session belongs upstream. Preview access cookies stay on Vercel.
const sessionName = "lab_tutor_session";

async function forward(request: NextRequest) {
  const origin = process.env.FASTAPI_ORIGIN;
  if (!origin) return new Response(null, { status: 503 });

  const url = new URL(origin);
  url.pathname = request.nextUrl.pathname;
  url.search = request.nextUrl.search;

  const headers = new Headers();
  for (const name of ["origin", "content-type"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  // FastAPI rate-limits sign-in per client. Vercel overwrites x-forwarded-for, so it cannot be spoofed there.
  const secret = process.env.PROXY_SECRET;
  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  if (secret && clientIp) {
    headers.set("x-proxy-secret", secret);
    headers.set("x-client-ip", clientIp);
  }

  const session = request.cookies.get(sessionName);
  if (session) headers.set("cookie", `${sessionName}=${encodeURIComponent(session.value)}`);

  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method: request.method,
      headers,
      body: request.method === "POST" ? await request.arrayBuffer() : undefined,
      signal: request.signal,
      cache: "no-store",
      redirect: "error",
    });
  } catch {
    return new Response(null, { status: 502 });
  }

  const responseHeaders = new Headers({ "cache-control": "private, no-store" });
  for (const name of ["content-type", "retry-after", "location"]) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  for (const cookie of upstream.headers.getSetCookie()) {
    if (cookie.startsWith(`${sessionName}=`)) responseHeaders.append("set-cookie", cookie);
  }
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
}

export { forward as GET, forward as POST };
