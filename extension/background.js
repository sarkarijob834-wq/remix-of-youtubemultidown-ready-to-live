// ============================================================================
// Smule Downloader — background service worker (v1.2)
// Tracks per-tab: captured media, page metadata, playlist items, profile items,
// and manages a global batch-download queue that opens tabs one at a time.
// ============================================================================

const MEDIA_RE = /\.(m4a|mp3|mp4|m3u8|aac|webm)(\?|$)/i;
const AUDIO_RE = /\.(m4a|mp3|aac)(\?|$)/i;
const VIDEO_RE = /\.(mp4|webm)(\?|$)/i;

// tabId -> {
//   audio:Set, video:Set, currentSrc:string,
//   pageType:"recording"|"playlist"|"profile"|"other",
//   meta: { title, singers, description, cover, plays, loves, timestamp, ownerName, playlistTitle },
//   playlist: Map(url -> { title, thumbnail, singer, plays, loves }),
//   profileRecordings: Map(url -> { title, thumbnail, singer, plays, loves }),
//   profilePlaylists: Map(url -> { title, thumbnail, count }),
//   upNext: Map(url -> { title, thumbnail, singer })
// }
const tabs = new Map();

function ensure(id) {
  if (!tabs.has(id)) {
    tabs.set(id, {
      audio: new Set(),
      video: new Set(),
      currentSrc: "",
      pageType: "other",
      meta: {},
      playlist: new Map(),
      profileRecordings: new Map(),
      profilePlaylists: new Map(),
      upNext: new Map(),
    });
  }
  return tabs.get(id);
}

function updateBadge(tabId) {
  const rec = tabs.get(tabId);
  if (!rec) {
    chrome.action.setBadgeText({ text: "", tabId }).catch(() => {});
    return;
  }
  let text = "";
  let color = "#E85D3F";
  if (rec.pageType === "playlist" && rec.playlist.size) {
    text = String(rec.playlist.size);
    color = "#1a1a1a";
  } else if (rec.pageType === "profile" && (rec.profileRecordings.size || rec.profilePlaylists.size)) {
    text = String(rec.profileRecordings.size + rec.profilePlaylists.size);
    color = "#4CAF50";
  } else {
    const n = rec.audio.size + rec.video.size;
    if (n) text = String(n);
  }
  chrome.action.setBadgeBackgroundColor({ color, tabId }).catch(() => {});
  chrome.action.setBadgeText({ text, tabId }).catch(() => {});
}

// ---------------- Network sniffer -----------------
chrome.webRequest.onCompleted.addListener(
  (d) => {
    if (d.tabId < 0) return;
    if (!MEDIA_RE.test(d.url)) return;
    const rec = ensure(d.tabId);
    if (AUDIO_RE.test(d.url)) rec.audio.add(d.url);
    else if (VIDEO_RE.test(d.url)) rec.video.add(d.url);
    else rec.video.add(d.url);
    updateBadge(d.tabId);
  },
  { urls: ["<all_urls>"] },
);

chrome.tabs.onRemoved.addListener((id) => tabs.delete(id));
chrome.tabs.onUpdated.addListener((id, info) => {
  if (info.status === "loading" && info.url) {
    tabs.delete(id);
    updateBadge(id);
  }
});

// ---------------- Queue (batch grab) ----------------
// Persistent queue stored in chrome.storage.local
// item: { id, url, title, thumbnail, singer, status: "pending"|"running"|"done"|"failed", capturedAudio?, capturedVideo? }
const QUEUE_KEY = "sm_queue_v1";
const SETTINGS_KEY = "sm_settings_v1";
const DEFAULT_SETTINGS = { autoName: true, preferredFormat: "audio", askSaveAs: false };

async function getQueue() {
  const r = await chrome.storage.local.get(QUEUE_KEY);
  return r[QUEUE_KEY] || [];
}
async function setQueue(q) {
  await chrome.storage.local.set({ [QUEUE_KEY]: q });
}
async function getSettings() {
  const r = await chrome.storage.local.get(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(r[SETTINGS_KEY] || {}) };
}

let queueRunning = false;
async function runQueue() {
  if (queueRunning) return;
  queueRunning = true;
  try {
    const settings = await getSettings();
    let q = await getQueue();
    for (;;) {
      q = await getQueue();
      const next = q.find((x) => x.status === "pending");
      if (!next) break;
      next.status = "running";
      await setQueue(q);
      try {
        await processQueueItem(next, settings);
        const q2 = await getQueue();
        const t = q2.find((x) => x.id === next.id);
        if (t) t.status = "done";
        await setQueue(q2);
      } catch (e) {
        const q2 = await getQueue();
        const t = q2.find((x) => x.id === next.id);
        if (t) { t.status = "failed"; t.error = String(e?.message || e); }
        await setQueue(q2);
      }
    }
  } finally {
    queueRunning = false;
  }
}

function waitTab(tabId, ms = 800) { return new Promise((r) => setTimeout(r, ms)); }

async function processQueueItem(item, settings) {
  const tab = await chrome.tabs.create({ url: item.url, active: false });
  // Wait for media to be captured (up to ~15s)
  let deadline = Date.now() + 15000;
  let rec;
  while (Date.now() < deadline) {
    await waitTab(tab.id, 900);
    rec = tabs.get(tab.id);
    if (rec && (rec.audio.size || rec.video.size)) break;
  }
  // Try to poke play by injecting a click on the play button
  if (!rec || (!rec.audio.size && !rec.video.size)) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const b = document.querySelector('button[aria-label*="play" i], [class*="play"] button, video, audio');
          if (b && b.play) { try { b.play(); } catch {} }
          if (b && b.click) { try { b.click(); } catch {} }
        },
      });
    } catch {}
    deadline = Date.now() + 12000;
    while (Date.now() < deadline) {
      await waitTab(tab.id, 900);
      rec = tabs.get(tab.id);
      if (rec && (rec.audio.size || rec.video.size)) break;
    }
  }
  rec = tabs.get(tab.id);
  const audio = rec ? [...rec.audio] : [];
  const video = rec ? [...rec.video] : [];
  item.capturedAudio = audio;
  item.capturedVideo = video;

  const pick = settings.preferredFormat === "video"
    ? (video[0] || audio[0])
    : (audio[0] || video[0]);
  if (!pick) throw new Error("No media captured");

  const ext = (pick.match(/\.(m4a|mp3|mp4|aac|webm)/i) || [".m4a"])[0].replace(".", "").toLowerCase();
  const filename = sanitizeFilename(`${item.title || "smule"}${item.singer ? " - " + item.singer : ""}.${ext}`);
  await new Promise((resolve, reject) => {
    chrome.downloads.download({ url: pick, filename, saveAs: !!settings.askSaveAs }, (id) => {
      if (chrome.runtime.lastError || !id) reject(new Error(chrome.runtime.lastError?.message || "download failed"));
      else resolve(id);
    });
  });
  // Close tab
  try { await chrome.tabs.remove(tab.id); } catch {}
}

function sanitizeFilename(name) {
  return (name || "smule")
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 150) || "smule";
}

// ---------------- Messages ----------------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === "GET_STATE") {
    const rec = tabs.get(msg.tabId);
    sendResponse({
      audio: rec ? [...rec.audio] : [],
      video: rec ? [...rec.video] : [],
      currentSrc: rec?.currentSrc || "",
      pageType: rec?.pageType || "other",
      meta: rec?.meta || {},
      playlist: rec ? [...rec.playlist.entries()].map(([url, m]) => ({ url, ...m })) : [],
      profileRecordings: rec ? [...rec.profileRecordings.entries()].map(([url, m]) => ({ url, ...m })) : [],
      profilePlaylists: rec ? [...rec.profilePlaylists.entries()].map(([url, m]) => ({ url, ...m })) : [],
      upNext: rec ? [...rec.upNext.entries()].map(([url, m]) => ({ url, ...m })) : [],
    });
    return true;
  }

  if (msg?.type === "PAGE_DATA" && sender.tab) {
    const rec = ensure(sender.tab.id);
    if (msg.pageType) rec.pageType = msg.pageType;
    if (msg.meta) rec.meta = { ...rec.meta, ...msg.meta };
    if (msg.currentSrc) rec.currentSrc = msg.currentSrc;
    (msg.audio || []).forEach((u) => rec.audio.add(u));
    (msg.video || []).forEach((u) => rec.video.add(u));
    (msg.playlist || []).forEach((it) => it.url && rec.playlist.set(it.url, it));
    (msg.profileRecordings || []).forEach((it) => it.url && rec.profileRecordings.set(it.url, it));
    (msg.profilePlaylists || []).forEach((it) => it.url && rec.profilePlaylists.set(it.url, it));
    (msg.upNext || []).forEach((it) => it.url && rec.upNext.set(it.url, it));
    updateBadge(sender.tab.id);
  }

  if (msg?.type === "DOWNLOAD") {
    getSettings().then((s) => {
      chrome.downloads.download(
        { url: msg.url, filename: sanitizeFilename(msg.filename), saveAs: msg.saveAs ?? !!s.askSaveAs },
        (id) => sendResponse({ ok: !!id, id }),
      );
    });
    return true;
  }

  if (msg?.type === "OPEN_TAB") {
    chrome.tabs.create({ url: msg.url, active: !!msg.active });
  }

  if (msg?.type === "QUEUE_ADD") {
    (async () => {
      const q = await getQueue();
      const existing = new Set(q.map((x) => x.url));
      const now = Date.now();
      (msg.items || []).forEach((it, i) => {
        if (!it?.url || existing.has(it.url)) return;
        q.push({
          id: `${now}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          url: it.url,
          title: it.title || "",
          thumbnail: it.thumbnail || "",
          singer: it.singer || "",
          status: "pending",
        });
      });
      await setQueue(q);
      runQueue();
      sendResponse({ ok: true, size: q.length });
    })();
    return true;
  }

  if (msg?.type === "QUEUE_GET") {
    getQueue().then((q) => sendResponse({ queue: q, running: queueRunning }));
    return true;
  }

  if (msg?.type === "QUEUE_CLEAR") {
    setQueue(msg.mode === "done"
      ? [] // caller passes 'done' with pre-filter; keep simple: clear all
      : [])
      .then(() => sendResponse({ ok: true }));
    return true;
  }

  if (msg?.type === "QUEUE_REMOVE") {
    (async () => {
      const q = (await getQueue()).filter((x) => x.id !== msg.id);
      await setQueue(q);
      sendResponse({ ok: true });
    })();
    return true;
  }

  if (msg?.type === "QUEUE_RUN") {
    runQueue();
    sendResponse({ ok: true });
    return true;
  }

  if (msg?.type === "SETTINGS_GET") {
    getSettings().then((s) => sendResponse(s));
    return true;
  }
  if (msg?.type === "SETTINGS_SET") {
    (async () => {
      const cur = await getSettings();
      const next = { ...cur, ...msg.patch };
      await chrome.storage.local.set({ [SETTINGS_KEY]: next });
      sendResponse(next);
    })();
    return true;
  }
});

// Resume queue on browser start
chrome.runtime.onStartup?.addListener(() => runQueue());
runQueue();
