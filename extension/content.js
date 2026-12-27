// ============================================================================
// Smule Downloader — content script (v1.2)
// Detects page type (recording | playlist | profile) and scrapes rich metadata:
// singers, play/love counts, cover art, description, up-next queue, and profile
// recording + playlist listings.  Auto-scrolls long lists to trigger lazy load.
// ============================================================================

(function () {
  const URL_RE = /https?:\/\/[^\s"'<>]+?\.(m4a|mp3|mp4|aac|webm|m3u8)(\?[^\s"'<>]*)?/gi;

  const path = location.pathname;
  const isPlaylist  = /^\/playlist\//.test(path);
  const isRecording = /^\/recording\//.test(path) || /^\/[^/]+\/[^/]+_\d+_\d+/.test(path);
  const RESERVED = /^\/(playlist|about|help|store|search|explore|songs|artists|topics|charts|inbox|settings|login|signup|download|recording|p|c|s|invitation|invites|smule|jam)(\/|$)/i;
  const isProfile   = !isPlaylist && !isRecording && /^\/[^/]+\/?$/.test(path) && !RESERVED.test(path);

  const pageType = isRecording ? "recording" : isPlaylist ? "playlist" : isProfile ? "profile" : "other";

  // ---------------- Media scanning ----------------
  function scanMedia() {
    const audio = new Set(), video = new Set();
    document.querySelectorAll("script").forEach((s) => {
      const m = (s.textContent || "").match(URL_RE);
      if (!m) return;
      for (const raw of m) {
        const u = raw.replace(/\\u002F/g, "/").replace(/\\\//g, "/");
        if (/\.(m4a|mp3|aac)(\?|$)/i.test(u)) audio.add(u);
        else video.add(u);
      }
    });
    let currentSrc = "";
    document.querySelectorAll("video,audio,source").forEach((el) => {
      const u = el.currentSrc || el.src;
      if (!u || !/^https?:/i.test(u)) return;
      if (el.tagName !== "SOURCE" && !el.paused) currentSrc = u;
      if (/\.(m4a|mp3|aac)(\?|$)/i.test(u)) audio.add(u);
      else video.add(u);
    });
    return { audio: [...audio], video: [...video], currentSrc };
  }

  // ---------------- Helpers ----------------
  function absolutize(href) { try { return new URL(href, location.origin).toString(); } catch { return ""; } }
  function clean(str, max = 140) { return (str || "").replace(/\s+/g, " ").trim().slice(0, max); }
  function isPerfHref(href) {
    if (!href) return false;
    if (/^\/(playlist|about|help|store|search|explore|songs|artists|topics|charts|inbox|settings|login|signup|download)/i.test(href)) return false;
    if (/^\/[^/]+\/[^/]+_\d+/.test(href)) return true;
    if (/^\/recording\//.test(href)) return true;
    if (/^\/p\/\d+_\d+/.test(href)) return true;
    return false;
  }
  function isPlaylistHref(href) { return /^\/playlist\/\d+_\d+/.test(href || ""); }

  // Traverse up looking for numeric stats (plays/loves) near an anchor
  function extractStats(anchor) {
    const container = anchor.closest("li,article,div,section") || anchor.parentElement;
    if (!container) return {};
    const text = container.innerText || "";
    // Pattern: "233 · 29" (plays · loves) or "233 plays"
    const dot = text.match(/(\d[\d,\.]*)\s*[·•]\s*(\d[\d,\.]*)/);
    if (dot) return { plays: dot[1], loves: dot[2] };
    const plays = text.match(/(\d[\d,\.]*)\s*plays?/i);
    const loves = text.match(/(\d[\d,\.]*)\s*(loves?|hearts?)/i);
    return { plays: plays?.[1], loves: loves?.[1] };
  }
  function nearbyImg(anchor) {
    const img = anchor.querySelector("img") || anchor.closest("li,article,div,section")?.querySelector("img");
    return img ? (img.getAttribute("src") || img.getAttribute("data-src") || "") : "";
  }
  function nearbySinger(anchor) {
    // In playlists, singer name usually sits in a sibling link to a profile
    const container = anchor.closest("li,article,div,section");
    if (!container) return "";
    const profileLink = [...container.querySelectorAll('a[href^="/"]')]
      .find((a) => {
        const h = a.getAttribute("href") || "";
        return /^\/[^/]+\/?$/.test(h) && !RESERVED.test(h) && a !== anchor;
      });
    return profileLink ? clean(profileLink.textContent, 60) : "";
  }

  // ---------------- Playlist scraping ----------------
  function scrapePlaylistItems() {
    const items = new Map();
    document.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (!isPerfHref(href)) return;
      const url = absolutize(href).split("#")[0].split("?")[0];
      if (!/^https?:\/\/(www\.)?smule\.com\//.test(url)) return;
      if (items.has(url)) return;
      let title = clean(a.getAttribute("title") || a.getAttribute("aria-label") || a.textContent);
      if (!title) {
        const parts = url.split("/").filter(Boolean);
        title = parts.slice(-2).join(" · ");
      }
      const stats = extractStats(a);
      items.set(url, {
        title,
        thumbnail: nearbyImg(a),
        singer: nearbySinger(a),
        plays: stats.plays || "",
        loves: stats.loves || "",
      });
    });
    return [...items.entries()].map(([url, m]) => ({ url, ...m }));
  }

  // ---------------- Profile scraping ----------------
  function scrapeProfileRecordings() {
    return scrapePlaylistItems(); // same shape — recording tiles on profile page
  }
  function scrapeProfilePlaylists() {
    const items = new Map();
    document.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (!isPlaylistHref(href)) return;
      const url = absolutize(href).split("#")[0].split("?")[0];
      if (items.has(url)) return;
      let title = clean(a.getAttribute("title") || a.getAttribute("aria-label") || a.textContent);
      if (!title) title = "Playlist";
      // count from surrounding text (e.g. "113 recordings")
      const container = a.closest("li,article,div,section");
      const countMatch = container ? (container.innerText || "").match(/(\d[\d,\.]*)\s*(recordings?|songs?|tracks?)/i) : null;
      items.set(url, {
        title,
        thumbnail: nearbyImg(a),
        count: countMatch ? countMatch[1] : "",
      });
    });
    return [...items.entries()].map(([url, m]) => ({ url, ...m }));
  }

  // ---------------- Recording page: metadata + up-next ----------------
  function scrapeRecordingMeta() {
    const meta = {};
    meta.title = clean(document.querySelector("h1")?.innerText || document.title.replace(/\s*[|·-]\s*Smule.*$/i, ""));
    meta.cover = document.querySelector('meta[property="og:image"]')?.content || "";
    meta.description = document.querySelector('meta[name="description"]')?.content || "";
    // Singers: profile links near the h1
    const h1 = document.querySelector("h1");
    const scope = h1?.closest("section,article,div,main") || document.body;
    const singerLinks = [...scope.querySelectorAll('a[href^="/"]')]
      .filter((a) => {
        const h = a.getAttribute("href") || "";
        return /^\/[^/]+\/?$/.test(h) && !RESERVED.test(h);
      })
      .map((a) => clean(a.textContent, 40))
      .filter(Boolean);
    meta.singers = [...new Set(singerLinks)].slice(0, 6).join(" & ");
    // Plays / loves / timestamp — grab from body text near title
    const body = document.body.innerText || "";
    const plays = body.match(/(\d[\d,\.]*)\s*plays?/i);
    const loves = body.match(/(\d[\d,\.]*)\s*loves?/i);
    if (plays) meta.plays = plays[1];
    if (loves) meta.loves = loves[1];
    const ago = body.match(/(\d+\s*(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?)\s*ago)/i);
    if (ago) meta.timestamp = ago[1];
    return meta;
  }

  function scrapeUpNext() {
    // "Up next" section contains recording links
    const items = new Map();
    const headings = [...document.querySelectorAll("h2,h3,h4,div,span")]
      .filter((el) => /up\s*next|autoplay|related|recommended/i.test(el.textContent || ""))
      .slice(0, 3);
    const scopes = headings.map((h) => h.closest("section,aside,div") || document.body);
    (scopes.length ? scopes : [document.body]).forEach((scope) => {
      scope.querySelectorAll("a[href]").forEach((a) => {
        const href = a.getAttribute("href") || "";
        if (!isPerfHref(href)) return;
        const url = absolutize(href).split("#")[0].split("?")[0];
        if (items.has(url)) return;
        items.set(url, {
          title: clean(a.getAttribute("title") || a.getAttribute("aria-label") || a.textContent),
          thumbnail: nearbyImg(a),
          singer: nearbySinger(a),
        });
      });
    });
    return [...items.entries()].map(([url, m]) => ({ url, ...m }));
  }

  // ---------------- Dispatch ----------------
  function push() {
    const media = scanMedia();
    const payload = {
      type: "PAGE_DATA",
      pageType,
      audio: media.audio,
      video: media.video,
      currentSrc: media.currentSrc,
      meta: {
        title: clean(document.title),
        pageUrl: location.href,
      },
    };
    if (pageType === "recording") {
      payload.meta = { ...payload.meta, ...scrapeRecordingMeta() };
      payload.upNext = scrapeUpNext();
    }
    if (pageType === "playlist") {
      payload.meta.playlistTitle = clean(document.querySelector("h1,h2")?.innerText || document.title);
      payload.playlist = scrapePlaylistItems();
    }
    if (pageType === "profile") {
      payload.meta.ownerName = path.replace(/^\/|\/$/g, "");
      payload.profileRecordings = scrapeProfileRecordings();
      payload.profilePlaylists = scrapeProfilePlaylists();
    }
    try { chrome.runtime.sendMessage(payload); } catch {}
  }

  // Auto-scroll long lists (playlist / profile) to trigger lazy load
  let scrolling = false;
  async function autoScroll() {
    if (scrolling) return;
    if (pageType !== "playlist" && pageType !== "profile") return;
    scrolling = true;
    let last = -1, stable = 0;
    for (let i = 0; i < 40 && stable < 3; i++) {
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise((r) => setTimeout(r, 700));
      push();
      const cur = document.querySelectorAll("a[href]").length;
      if (cur === last) stable++; else { stable = 0; last = cur; }
    }
    window.scrollTo(0, 0);
    scrolling = false;
  }

  // Initial + observer
  push();
  const mo = new MutationObserver(() => push());
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "href"] });
  if (pageType === "playlist" || pageType === "profile") setTimeout(autoScroll, 1200);

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === "REQUEST_RESCAN") push();
    if (msg?.type === "REQUEST_AUTOSCROLL") autoScroll();
  });
})();
