import { createFileRoute } from "@tanstack/react-router";

function sanitizeFilename(name: string, ext: string) {
  const base = (name || "smule")
    .replace(/[\\/:*?"<>|\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120) || "smule";
  return `${base}.${ext}`;
}

const CDN_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  accept: "*/*",
  "accept-language": "en-US,en;q=0.9",
  referer: "https://www.smule.com/",
  origin: "https://www.smule.com",
};

/** Resolve any URL through Smule's /redir wrapper by following redirects once. */
async function resolveFinalUrl(url: string): Promise<{ url: string; response: Response }> {
  const r = await fetch(url, { headers: CDN_HEADERS, redirect: "follow" });
  return { url: r.url, response: r };
}

/** Parse an HLS playlist and pick the highest-bandwidth variant if it's a master. */
function pickHlsVariant(playlist: string, base: string): string {
  const lines = playlist.split(/\r?\n/);
  let best: { bw: number; uri: string } | null = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const m = l.match(/#EXT-X-STREAM-INF:.*?BANDWIDTH=(\d+)/i);
    if (m) {
      const uri = lines[i + 1]?.trim();
      if (uri && !uri.startsWith("#")) {
        const bw = parseInt(m[1], 10);
        if (!best || bw > best.bw) best = { bw, uri };
      }
    }
  }
  if (!best) return "";
  return new URL(best.uri, base).toString();
}

/** From a media playlist, get the single underlying .ts/.mp4 file (byte-range HLS). */
function pickHlsSegmentFile(playlist: string, base: string): string | null {
  const lines = playlist.split(/\r?\n/);
  for (const l of lines) {
    const t = l.trim();
    if (!t || t.startsWith("#")) continue;
    return new URL(t, base).toString();
  }
  return null;
}

async function resolveHlsToMedia(m3u8Url: string, body: string): Promise<string | null> {
  let playlist = body;
  let base = m3u8Url;
  // If master, follow to variant playlist
  if (/#EXT-X-STREAM-INF/i.test(playlist)) {
    const variant = pickHlsVariant(playlist, base);
    if (!variant) return null;
    const r = await fetch(variant, { headers: CDN_HEADERS });
    if (!r.ok) return null;
    playlist = await r.text();
    base = variant;
  }
  return pickHlsSegmentFile(playlist, base);
}

function redirectToSource(mediaUrl: string) {
  return Response.redirect(mediaUrl, 302);
}

export const Route = createFileRoute("/api/public/download")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const to = url.searchParams.get("to") || "";
        const title = url.searchParams.get("title") || "smule";
        const kind = url.searchParams.get("kind") === "video" ? "video" : "audio";
        const audioOnly = url.searchParams.get("audio") === "1";

        if (!/^https?:\/\//i.test(to)) {
          return new Response("Missing or invalid `to`", { status: 400 });
        }
        try {
          const host = new URL(to).hostname;
          if (!/(^|\.)smule\.com$|(^|\.)smule-cdn\.com$|smule/i.test(host)) {
            return new Response("Host not allowed", { status: 400 });
          }
        } catch {
          return new Response("Bad URL", { status: 400 });
        }

        // Step 1: resolve /redir → final CDN URL (or direct CDN URL).
        let mediaUrl = to;
        try {
          const r = await fetch(to, { headers: CDN_HEADERS, redirect: "follow" });
          mediaUrl = r.url;
          if (!r.ok) {
            return redirectToSource(mediaUrl);
          }
          const ct = r.headers.get("content-type") || "";
          // Step 2: if HLS, walk the playlist to the underlying media file.
          if (/mpegurl/i.test(ct) || /\.m3u8(?:\?|$)/i.test(mediaUrl)) {
            const text = await r.text();
            const media = await resolveHlsToMedia(mediaUrl, text);
            if (!media) {
              return new Response("HLS playlist had no downloadable media", { status: 502 });
            }
            mediaUrl = media;
          } else {
            // Not HLS — cancel and re-fetch below with Range support.
            try { r.body?.cancel(); } catch {}
          }
        } catch (e) {
          console.error("download proxy: initial fetch failed", e);
          return redirectToSource(mediaUrl);
        }

        // Step 3: fetch the final media file with Range forwarding.
        const range = request.headers.get("range");
        let upstream: Response;
        try {
          upstream = await fetch(mediaUrl, {
            headers: { ...CDN_HEADERS, ...(range ? { range } : {}) },
            redirect: "follow",
          });
        } catch (e) {
          console.error("download proxy: media fetch failed", e);
          return new Response("Upstream unreachable", { status: 502 });
        }

        const upCt = upstream.headers.get("content-type") || "";
        if (!upstream.ok && upstream.status !== 206) {
          console.error("download proxy: upstream bad status", upstream.status, mediaUrl);
          return redirectToSource(mediaUrl);
        }
        if (/text\/html/i.test(upCt) || !upstream.body) {
          return redirectToSource(mediaUrl);
        }

        // Determine extension based on final URL / content-type.
        const isTs = /video\/mp2t/i.test(upCt) || /\.ts(?:\?|$)/i.test(mediaUrl);
        const isMp4 = /video\/mp4/i.test(upCt) || /\.mp4(?:\?|$)/i.test(mediaUrl);
        const isM4a = /audio\/mp4/i.test(upCt) || /\.m4a(?:\?|$)/i.test(mediaUrl);
        const isMp3 = /audio\/mpeg/i.test(upCt) || /\.mp3(?:\?|$)/i.test(mediaUrl);

        let ext = "bin";
        let outCt = upCt || "application/octet-stream";
        if (audioOnly) {
          ext = "m4a";
          outCt = "audio/mp4";
        } else if (kind === "video") {
          // HLS-sourced videos come back as MPEG-TS — keep .ts extension so
          // players (VLC, mpv, QuickTime) recognise the container.
          if (isTs) { ext = "ts"; outCt = "video/mp2t"; }
          else if (isMp4) { ext = "mp4"; outCt = "video/mp4"; }
          else { ext = "ts"; outCt = upCt || "video/mp2t"; }
        } else {
          if (isMp3) { ext = "mp3"; outCt = "audio/mpeg"; }
          else if (isM4a) { ext = "m4a"; outCt = "audio/mp4"; }
          else if (isTs) { ext = "ts"; outCt = "video/mp2t"; }
          else { ext = "m4a"; outCt = outCt || "audio/mp4"; }
        }
        const filename = sanitizeFilename(title, ext);

        const headers = new Headers();
        headers.set("content-type", outCt);
        headers.set(
          "content-disposition",
          `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
        );
        const cl = upstream.headers.get("content-length");
        if (cl && /^\d+$/.test(cl)) headers.set("content-length", cl);
        if (range) {
          const cr = upstream.headers.get("content-range");
          if (cr) headers.set("content-range", cr);
        }
        headers.set("accept-ranges", "bytes");
        headers.set("cache-control", "no-store");
        headers.set("x-content-type-options", "nosniff");
        headers.set("access-control-allow-origin", "*");

        const status = range && upstream.status === 206 ? 206 : 200;
        return new Response(upstream.body, { status, headers });
      },
    },
  },
});
