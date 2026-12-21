// The site's files, bundled into the Worker. Only what is listed here is online.
import index from "../index.html";
import missing from "../404.html";
import manifest from "../manifest.webmanifest";
import robots from "../robots.txt";
import og from "../og.jpg";
import icon180 from "../icon-180.png";
import icon192 from "../icon-192.png";
import icon512 from "../icon-512.png";

const HTML = "text/html; charset=utf-8", DAY = "public, max-age=86400", FRESH = "public, max-age=0, must-revalidate";
const FILES = {
  "/": [index, HTML, FRESH],
  "/manifest.webmanifest": [manifest, "application/manifest+json", DAY],
  "/robots.txt": [robots, "text/plain; charset=utf-8", DAY],
  "/og.jpg": [og, "image/jpeg", DAY],
  "/icon-180.png": [icon180, "image/png", DAY],
  "/icon-192.png": [icon192, "image/png", DAY],
  "/icon-512.png": [icon512, "image/png", DAY],
  "/favicon.ico": [icon192, "image/png", DAY],
};
const SAFE = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "SAMEORIGIN",
  "permissions-policy": "geolocation=(), microphone=(), payment=()",
  "strict-transport-security": "max-age=31536000",
  "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'",
};

export function page(request, url, version) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
  if (url.protocol === "http:" && url.hostname.endsWith(".workers.dev")) return Response.redirect("https://" + url.host + url.pathname, 301);
  if (url.pathname === "/index.html") return Response.redirect(url.origin + "/", 301);
  const file = Object.hasOwn(FILES, url.pathname) ? FILES[url.pathname] : null;
  const [body, type, cache] = file || [missing, HTML, "no-store"];
  const headers = { ...SAFE, "content-type": type, "cache-control": cache };
  if (file && version) {
    headers.etag = `W/"${version}"`;
    if (request.headers.get("if-none-match")?.includes(version)) return new Response(null, { status: 304, headers });
  }
  // link previews need full addresses, so they are filled in for whichever address the visitor used
  const out = body === index ? index.replace("<!--address-->", `<link rel="canonical" href="${url.origin}/">\n<meta property="og:url" content="${url.origin}/">\n<meta property="og:image" content="${url.origin}/og.jpg">`) : body;
  return new Response(request.method === "HEAD" ? null : out, { status: file ? 200 : 404, headers });
}
