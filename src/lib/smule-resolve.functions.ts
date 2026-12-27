import { createServerFn } from "@tanstack/react-start";

const BOT_UA =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
const FB_UA = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";
const TWITTER_UA = "Twitterbot/1.0";
const DISCORD_UA = "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)";
const BING_UA =
  "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)";
const SMULE_RC4_SECRET = "M=|ZUyMu^-qWb}VL^jJd}Mv)8y%bQWXf>IFBDcJ>%4zg2Ci|telj`dVZ@";

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\\u002F/gi, "/")
    .replace(/\\\//g, "/");

/** Method A — strict attr-order meta tag match */
function metaByAttr(html: string, key: string, attr: "property" | "name"): string | null {
  const re = new RegExp(
    `<meta[^>]*${attr}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'][^>]*>`,
    "i",
  );
  const tag = html.match(re)?.[0];
  if (!tag) return null;
  const content = tag.match(/content=["']([^"']+)["']/i)?.[1];
  return content ? decode(content) : null;
}

/** Method B — reversed attribute order (content before property/name) */
function metaReversed(html: string, key: string): string | null {
  const re = new RegExp(
    `<meta[^>]*content=["']([^"']+)["'][^>]*(?:property|name)=["']${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`,
    "i",
  );
  return html.match(re)?.[1] ? decode(html.match(re)![1]) : null;
}

/** Method C — any meta with that key regardless of attribute order */
function metaAny(html: string, key: string): string | null {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`<meta\\b[^>]*\\b(?:property|name)=["']${escaped}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0];
  if (!tag) return null;
  return tag.match(/content=["']([^"']+)["']/i)?.[1] ?? null;
}

/** Method D — link rel= (used for some image variants) */
function linkRel(html: string, rel: string): string | null {
  const re = new RegExp(`<link[^>]*rel=["']${rel}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0];
  if (!tag) return null;
  const href = tag.match(/href=["']([^"']+)["']/i)?.[1];
  return href ? decode(href) : null;
}

function pickMeta(html: string, keys: string[], attr: "property" | "name" = "property"): string | null {
  for (const k of keys) {
    const v = metaByAttr(html, k, attr) || metaReversed(html, k) || metaAny(html, k);
    if (v) return v;
  }
  return null;
}

/** Fallback — scan inline JSON / script blobs for a matching URL pattern */
function scanForUrl(html: string, patterns: RegExp[]): string | null {
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return decode(m[1]);
  }
  return null;
}

function rc4(input: Uint8Array, key: string) {
  const s = Array.from({ length: 256 }, (_, i) => i);
  const k = new TextEncoder().encode(key);
  let j = 0;
  for (let i = 0; i < 256; i++) {
    j = (j + s[i] + k[i % k.length]) & 255;
    [s[i], s[j]] = [s[j], s[i]];
  }

  const out = new Uint8Array(input.length);
  let i = 0;
  j = 0;
  for (let n = 0; n < input.length; n++) {
    i = (i + 1) & 255;
    j = (j + s[i]) & 255;
    [s[i], s[j]] = [s[j], s[i]];
    out[n] = input[n] ^ s[(s[i] + s[j]) & 255];
  }
  return new TextDecoder().decode(out);
}

function decodeSmuleMediaUrl(value: string | null): string | null {
  if (!value) return null;
  const raw = decode(value);
  if (!raw.startsWith("e:")) return raw;
  try {
    const binary = atob(raw.slice(2));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = rc4(bytes, SMULE_RC4_SECRET);
    return /^https?:\/\//i.test(decoded) ? decoded : null;
  } catch (e) {
    console.error("[smule-resolve] encrypted media decode failed", e);
    return null;
  }
}

async function fetchWith(url: string, ua: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      "user-agent": ua,
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "accept-language": "en-US,en;q=0.9",
      "accept-encoding": "gzip, deflate, br",
      "cache-control": "no-cache",
      pragma: "no-cache",
      "upgrade-insecure-requests": "1",
    },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`Upstream ${res.status}`);
  const text = await res.text();
  if (/Just a moment|cdn-cgi\/challenge-platform|enable JavaScript and cookies/i.test(text)) {
    throw new Error("Smule challenge page");
  }
  return text;
}

/** Reader-proxy fallback — bypasses origin IP blocks. Retries on 429. */
async function fetchViaReader(url: string): Promise<string> {
  const proxyUrl = `https://r.jina.ai/${url}`;
  const jinaKey = process.env.JINA_API_KEY;
  for (let attempt = 0; attempt < 3; attempt++) {
    const headers: Record<string, string> = {
      "x-return-format": "html",
      "user-agent": BROWSER_UA,
      accept: "text/html,*/*;q=0.8",
    };
    if (jinaKey) headers.authorization = `Bearer ${jinaKey}`;
    const res = await fetch(proxyUrl, { headers, redirect: "follow" });
    if (res.ok) return await res.text();
    if (res.status === 429 || res.status >= 500) {
      await new Promise((r) => setTimeout(r, 700 + attempt * 800));
      continue;
    }
    throw new Error(`Reader ${res.status}`);
  }
  throw new Error("Reader busy");
}

/** Google web cache — usually reachable when origin blocks Worker IPs */
async function fetchViaGoogleCache(url: string): Promise<string> {
  const proxyUrl = `https://webcache.googleusercontent.com/search?q=cache:${encodeURIComponent(url)}`;
  const res = await fetch(proxyUrl, {
    headers: { "user-agent": BROWSER_UA, accept: "text/html,*/*;q=0.8" },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`Cache ${res.status}`);
  return await res.text();
}

/** Try direct UAs first, then reader proxies with retry, then Google cache */
async function robustFetch(url: string): Promise<string> {
  const uas = [BOT_UA, BING_UA, TWITTER_UA, DISCORD_UA, FB_UA, BROWSER_UA];
  let lastErr: unknown = null;
  for (const ua of uas) {
    try {
      const html = await fetchWith(url, ua);
      if (html && html.length > 500) return html;
    } catch (e) {
      lastErr = e;
    }
  }
  try {
    const html = await fetchViaReader(url);
    if (html && html.length > 500) return html;
  } catch (e) {
    lastErr = e;
  }
  try {
    const html = await fetchViaGoogleCache(url);
    if (html && html.length > 500) return html;
  } catch (e) {
    lastErr = e;
  }
  throw lastErr instanceof Error ? lastErr : new Error("Could not load page");
}

// ---------- Multi-method stream extraction ----------

const MEDIA_EXT = /\.(mp4|m4a|mp3|aac|m3u8|webm)(?:\?|#|$)/i;

/** Method 2 — pull encrypted media_url out of the inline DataStore JSON */
function fromInlineJson(html: string): string | null {
  // e.g. "video_media_mp4_url":"e:...."  or  "media_url":"e:..."
  const m =
    html.match(/"video_media_mp4_url"\s*:\s*"([^"]+)"/i) ||
    html.match(/"video_media_url"\s*:\s*"([^"]+)"/i) ||
    html.match(/"media_url"\s*:\s*"([^"]+)"/i);
  if (!m?.[1]) return null;
  // Encrypted values ("e:...") aren't playable on their own — return null so
  // we fall through to the signed redir URL extractor.
  if (/^e:/i.test(m[1])) return null;
  return decode(m[1]);
}

function fromPerformanceData(html: string): { url: string; kind: "audio" | "video"; contentType: string; method: string } | null {
  const pick = (key: string) => html.match(new RegExp(`"${key}"\\s*:\\s*"([^"]+)"`, "i"))?.[1] || null;
  const type = html.match(/"type"\s*:\s*"(audio|video)"/i)?.[1];
  const candidates = [
    { key: "video_media_mp4_url", kind: "video" as const, contentType: "video/mp4" },
    { key: "media_url", kind: "audio" as const, contentType: "audio/mp4" },
    { key: "video_media_url", kind: "video" as const, contentType: "application/vnd.apple.mpegurl" },
    { key: "visualizer_media_url", kind: "video" as const, contentType: "video/mp4" },
  ];

  for (const candidate of candidates) {
    if (candidate.kind === "video" && type === "audio") continue;
    const mediaUrl = decodeSmuleMediaUrl(pick(candidate.key));
    if (mediaUrl && isMediaUrl(mediaUrl)) {
      return {
        url: mediaUrl,
        kind: candidate.kind,
        contentType: candidate.contentType,
        method: `datastore:${candidate.key}`,
      };
    }
  }
  return null;
}

/** Method 5 — scan ALL http URLs, keep only media extensions */
function scanAnyMediaUrl(html: string): string | null {
  const urls = html.match(/https?:\/\/[^\s"'<>\\)]+/g) || [];
  for (const raw of urls) {
    const u = decode(raw).replace(/[.,;:!?)]+$/, "");
    if (MEDIA_EXT.test(u)) return u;
  }
  return null;
}

/** Method 6 — Smule's signed /redir?e=1&...&url=e:... endpoint */
function scanRedirUrl(html: string): string | null {
  const m =
    html.match(/"(https?:\/\/(?:www\.)?smule\.com\/redir\?e=1&[^"']+)"/i) ||
    html.match(/(https?:\/\/(?:www\.)?smule\.com\/redir\?e=1&[^\s"'<>\\]+)/i);
  return m?.[1] ? decode(m[1]) : null;
}

/**
 * Try each extraction method in order. Returns the first hit plus the
 * method label so we can log which one succeeded.
 */
function isMediaUrl(u: string): boolean {
  // Reject the frame/embed/twitter HTML pages that og:video sometimes points at.
  if (/\/(frame\/box|embed|twitter)(?:$|[/?#])/i.test(u)) return false;
  // Accept signed redir, direct CDN media, or anything with a media extension.
  if (/\/redir\?e=1/i.test(u)) return true;
  if (MEDIA_EXT.test(u)) return true;
  if (/cdn\.smule\.com/i.test(u)) return true;
  return false;
}

function extractStream(frameHtml: string): { url: string; method: string } | null {
  const methods: [string, () => string | null][] = [
    ["meta:twitter:player:stream", () => pickMeta(frameHtml, ["twitter:player:stream"], "name")],
    ["scan:redir?e=1", () => scanRedirUrl(frameHtml)],
    ["inline-json:media_url", () => fromInlineJson(frameHtml)],
    ["scan:any-media-ext", () => scanAnyMediaUrl(frameHtml)],
    ["meta:og:video", () => pickMeta(frameHtml, ["og:video:secure_url", "og:video:url", "og:video"], "property")],
  ];
  for (const [label, fn] of methods) {
    try {
      const v = fn();
      if (v && isMediaUrl(v)) return { url: v, method: label };
    } catch (e) {
      console.error("[smule-resolve] method threw", label, e);
    }
  }
  return null;
}

// ---------- In-memory result cache (per-worker, 12h) ----------
type CacheEntry = { at: number; value: ResolveResult };
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const cache = new Map<string, CacheEntry>();
function canonKey(url: string) {
  return url.trim().split(/[?#]/)[0].toLowerCase();
}

type ResolveResult = {
  title: string;
  thumbnail: string;
  iframeUrl: string;
  streamUrl: string;
  contentType: string;
  kind: "audio" | "video";
};

export const resolveSmule = createServerFn({ method: "POST" })
  .inputValidator((input: { url: string }) => {
    if (!input?.url || typeof input.url !== "string") throw new Error("URL required");
    const u = input.url.trim();
    if (!/^https?:\/\/(www\.)?smule\.com\//i.test(u)) throw new Error("Not a Smule URL");
    return { url: u };
  })
  .handler(async ({ data }): Promise<ResolveResult> => {
    const key = canonKey(data.url);
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      console.log("[smule-resolve] cache hit", key);
      return hit.value;
    }

    // Step 1 — fetch the recording page
    let pageHtml: string;
    try {
      pageHtml = await robustFetch(data.url);
    } catch (e) {
      console.error("[smule-resolve] page fetch failed", data.url, e);
      throw new Error("Could not reach Smule right now. Try again.");
    }
    console.log("[smule-resolve] page fetched", data.url, "len", pageHtml.length);

    const pageStream = fromPerformanceData(pageHtml);

    const title =
      pickMeta(pageHtml, ["og:title", "twitter:title"], "property") ||
      pickMeta(pageHtml, ["twitter:title"], "name") ||
      pageHtml.match(/<title>([^<]+)<\/title>/i)?.[1] ||
      "Smule performance";

    const thumbnail =
      pickMeta(pageHtml, ["og:image:secure_url", "og:image", "twitter:image"], "property") ||
      pickMeta(pageHtml, ["twitter:image"], "name") ||
      linkRel(pageHtml, "image_src") ||
      "";

    // Prefer og:video (real /frame/box iframe) over inline oEmbed metadata.
    const iframeUrl =
      pickMeta(pageHtml, ["og:video:secure_url", "og:video:url", "og:video"], "property") ||
      pickMeta(pageHtml, ["twitter:player"], "name") ||
      scanForUrl(pageHtml, [
        /"(https?:\/\/(?:www\.)?smule\.com\/[^"]*\/frame\/box[^"]*)"/i,
        /(https?:\/\/(?:www\.)?smule\.com\/[^\s"'<>]*\/frame\/box[^\s"'<>]*)/i,
        /"(https?:\/\/(?:www\.)?smule\.com\/[^"]*\/embed[^"]*)"/i,
      ]);

    if (pageStream) {
      const result: ResolveResult = {
        title: title.replace(/\s*\|\s*Smule\s*$/i, "").trim(),
        thumbnail,
        iframeUrl: iframeUrl || data.url,
        streamUrl: pageStream.url,
        contentType: pageStream.contentType,
        kind: pageStream.kind,
      };
      console.log("[smule-resolve] stream via", pageStream.method, "→", pageStream.url.slice(0, 120));
      cache.set(key, { at: Date.now(), value: result });
      return result;
    }

    if (!iframeUrl) {
      console.error("[smule-resolve] no iframe url in page html", pageHtml.slice(0, 500));
      throw new Error("Could not locate performance data");
    }
    console.log("[smule-resolve] iframe url", iframeUrl);

    // Step 2 — fetch the embed page
    let frameHtml: string;
    try {
      frameHtml = await robustFetch(iframeUrl);
    } catch (e) {
      console.error("[smule-resolve] frame fetch failed", iframeUrl, e);
      throw new Error("Could not load the performance frame. Try again.");
    }
    console.log("[smule-resolve] frame fetched", "len", frameHtml.length);

    const frameStream = fromPerformanceData(frameHtml);
    if (frameStream) {
      const result: ResolveResult = {
        title: title.replace(/\s*\|\s*Smule\s*$/i, "").trim(),
        thumbnail,
        iframeUrl,
        streamUrl: frameStream.url,
        contentType: frameStream.contentType,
        kind: frameStream.kind,
      };
      console.log("[smule-resolve] stream via", frameStream.method, "→", frameStream.url.slice(0, 120));
      cache.set(key, { at: Date.now(), value: result });
      return result;
    }

    // Step 3 — try every extraction method in order
    const hit2 = extractStream(frameHtml);
    if (!hit2) {
      const hint =
        frameHtml.match(/[\s\S]{0,120}(?:twitter:player:stream|redir\?e=1|media_url)[\s\S]{0,200}/i)?.[0] ||
        frameHtml.slice(0, 400);
      console.error("[smule-resolve] all methods failed; frame hint:", hint);
      throw new Error("This recording isn't publicly downloadable — Smule doesn't expose its media URL. Try a different performance.");
    }
    console.log("[smule-resolve] stream via", hit2.method, "→", hit2.url.slice(0, 120));

    const streamUrl = hit2.url;
    const contentType =
      pickMeta(frameHtml, ["twitter:player:stream:content_type"], "name") ||
      (/\.(m4a|mp3|aac)(?:\?|$)/i.test(streamUrl) ? "audio/mp4" : "video/mp4");

    const isVideo = /video\//i.test(contentType) || /\.mp4(?:\?|$)/i.test(streamUrl);
    const result: ResolveResult = {
      title: title.replace(/\s*\|\s*Smule\s*$/i, "").trim(),
      thumbnail,
      iframeUrl,
      streamUrl,
      contentType,
      kind: isVideo ? "video" : "audio",
    };

    // Smule's /redir URLs are signed with a short-ish TTL, so keep the cache
    // window small enough that we re-resolve well before signatures expire.
    cache.set(key, { at: Date.now(), value: result });
    return result;
  });
