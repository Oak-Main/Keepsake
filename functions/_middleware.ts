import { APP_PAGES } from "../src/utils/pageInfo";

interface Env {
  ASSETS: Fetcher;
  AEO_MD_KV?: KVNamespace;
}

const CANONICAL_HOST = "keepsakealmanac.com";
const CANONICAL_ORIGIN = `https://${CANONICAL_HOST}`;
const SAFE_MD_PATH =/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;

// Every page in aeo.config.json has a text copy.
const ALLOWED_MD_PATHS = new Set<string>([
  "/llms.txt",
  "/index.md",
  "/about.md",
  "/guides.md",
  "/how-to-record-family-stories.md",
  "/preserve-old-family-photos.md",
  "/family-milestones-by-age.md",
  "/questions-to-ask-grandparents.md",
  "/questions-to-ask-your-grandmother.md",
  "/questions-to-ask-your-grandfather.md",
  "/questions-to-ask-your-parents.md",
  "/questions-to-ask-a-dying-loved-one.md",
  "/family-recipe-questions.md",
  "/family-reunion-questions.md",
  "/holiday-gathering-questions.md",
  "/memory-box-ideas.md",
  "/babys-first-year-keepsake-checklist.md",
]);

function normalizeMdPath(pathname: string): string | null {
  if (pathname === "/llms.txt") return "/llms.txt";
  const stripped = pathname.startsWith("/aeo/") ? pathname.slice(4) : pathname;
  if (SAFE_MD_PATH.test(stripped) && ALLOWED_MD_PATHS.has(stripped)) {
    return stripped;
  }
  return null;
}

function htmlRouteToMdPath(pathname: string): string | null {
  if (pathname === "/" || pathname === "/index.html") return "/index.md";
  const clean = pathname
    .replace(/\/index\.html$/, "")
    .replace(/\.html$/, "")
    .replace(/\/+$/, "");
  if (!clean) return "/index.md";
  const candidate = `${clean}.md`;
  return ALLOWED_MD_PATHS.has(candidate) ? candidate : null;
}

function wantsMarkdown(request: Request): boolean {
  const accept = (request.headers.get("accept") || "").toLowerCase();
  if (!accept.includes("text/markdown")) return false;
  return !accept.includes("text/html") || accept.indexOf("text/markdown") < accept.indexOf("text/html");
}

function appendVary(headers: Headers, token: string): void {
  const existing = headers.get("vary");
  if (!existing) {
    headers.set("vary", token);
    return;
  }
  const parts = existing.split(",").map((p) => p.trim().toLowerCase());
  if (!parts.includes(token.toLowerCase())) {
    headers.set("vary", `${existing}, ${token}`);
  }
}

async function serveMarkdown(mdPath: string, request: Request, env: Env, origin: string): Promise<Response | null> {
  const kvKey = `${CANONICAL_HOST}${mdPath}`;
  let body: string | null = null;

  if (env.AEO_MD_KV) {
    body = await env.AEO_MD_KV.get(kvKey);
  }
  if (body === null) {
    const assetPath = mdPath === "/llms.txt" ? "/_aeo_kv/llms.txt" : `/_aeo_kv${mdPath}`;
    const assetResp = await env.ASSETS.fetch(new Request(`${origin}${assetPath}`, { method: "GET" }));
    if (assetResp.ok) {
      body = await assetResp.text();
    }
  }
  if (body === null) return null;

  const headers = new Headers({
    "content-type": "text/markdown; charset=utf-8",
    "x-robots-tag": "noindex",
    "x-content-type-options": "nosniff",
    "cache-control": "public, max-age=300",
    vary: "Accept",
  });
  return new Response(request.method === "HEAD" ? null : body, { status: 200, headers });
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const p = url.pathname;

  if (p.startsWith("/api/")) {
    return next();
  }

  const directMd = normalizeMdPath(p);
  if (directMd) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, {
        status: 405,
        headers: {
          allow: "GET, HEAD",
          "x-robots-tag": "noindex",
          "x-content-type-options": "nosniff",
        },
      });
    }
    const mdResp = await serveMarkdown(directMd, request, env, url.origin);
    if (mdResp) return mdResp;
  }

  if ((request.method === "GET" || request.method === "HEAD") && wantsMarkdown(request)) {
    const negotiatedMd = htmlRouteToMdPath(p);
    if (negotiatedMd) {
      const mdResp = await serveMarkdown(negotiatedMd, request, env, url.origin);
      if (mdResp) return mdResp;
    }
  }

  let response = await next();
  const ct = (response.headers.get("content-type") || "").toLowerCase();

  // The tool pages are client-side routes served from the one index.html, whose canonical and
  // og:url name the home page. Left alone, every tool page tells search engines it is a copy of
  // the home page (IMP-06, RC-03). Point both at the page's own address, without a trailing
  // slash, which is the form the sitemap lists and the app's navigation links to. Each page also
  // gets its own title and description.
  const spaRoute = p.replace(/\/+$/, "");
  const page = Object.hasOwn(APP_PAGES, spaRoute) ? APP_PAGES[spaRoute] : undefined;
  if (response.status === 200 && ct.includes("text/html") && page) {
    const self = `${CANONICAL_ORIGIN}${spaRoute}`;
    response = new HTMLRewriter()
      .on('link[rel="canonical"]', { element: (el) => el.setAttribute("href", self) })
      .on('meta[property="og:url"]', { element: (el) => el.setAttribute("content", self) })
      .on("title", { element: (el) => el.setInnerContent(page.title) })
      .on('meta[property="og:title"], meta[name="twitter:title"]', {
        element: (el) => el.setAttribute("content", page.title),
      })
      .on('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', {
        element: (el) => el.setAttribute("content", page.description),
      })
      .transform(response);
  }

  if (response.status === 200 && ct.includes("text/html")) {
    const mdPath = htmlRouteToMdPath(p);
    if (mdPath) {
      const headers = new Headers(response.headers);
      headers.append("link", `<${CANONICAL_ORIGIN}${mdPath}>; rel="alternate"; type="text/markdown"`);
      appendVary(headers, "Accept");
      return new Response(request.method === "HEAD" ? null : response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }
  }

  return response;
};
