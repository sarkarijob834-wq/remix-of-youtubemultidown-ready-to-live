// ============================================================================
// Smule Downloader — popup logic (v1.2)
// ============================================================================

const $ = (id) => document.getElementById(id);
const send = (msg) => new Promise((res) => chrome.runtime.sendMessage(msg, res));

function sanitize(name) {
  return (name || "smule")
    .replace(/\s*[|·-]\s*Smule.*$/i, "")
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120) || "smule";
}
function num(n) {
  if (!n) return "";
  const clean = String(n).replace(/[^\d.]/g, "");
  const v = parseFloat(clean);
  if (isNaN(v)) return String(n);
  if (v >= 1000000) return (v / 1000000).toFixed(1) + "M";
  if (v >= 1000) return (v / 1000).toFixed(1) + "K";
  return String(v);
}

let state = {
  tabId: null,
  pageType: "other",
  meta: {},
  audio: [],
  video: [],
  currentSrc: "",
  playlist: [],
  profileRecordings: [],
  profilePlaylists: [],
  upNext: [],
  plShown: 10,
  prShown: 10,
  plSearch: "",
  plSort: "default",
  prSearch: "",
  prTab: "recordings",
  settings: { autoName: true, preferredFormat: "audio", askSaveAs: false },
};

// ---------- Copy helpers ----------
async function copyText(txt, btn) {
  try {
    await navigator.clipboard.writeText(txt);
    if (btn) {
      const prev = btn.textContent;
      btn.textContent = "✓ Copied";
      setTimeout(() => (btn.textContent = prev), 1200);
    }
  } catch {}
}

// ---------- Smart filename ----------
function buildFilename(url, opts = {}) {
  const ext = (url.match(/\.(m4a|mp3|mp4|aac|webm)/i) || [".m4a"])[0].replace(".", "").toLowerCase();
  if (!state.settings.autoName) {
    return `smule-${Date.now()}.${ext}`;
  }
  const title = opts.title || state.meta.title || "smule";
  const singer = opts.singer || state.meta.singers || "";
  const base = singer ? `${title} - ${singer}` : title;
  return sanitize(base) + "." + ext;
}

// ---------- Media rows ----------
function mediaRow(url, kind) {
  const row = document.createElement("div");
  row.className = "row";
  if (url === state.currentSrc) row.classList.add("playing");

  const u = document.createElement("div");
  u.className = "url";
  if (url === state.currentSrc) {
    const tag = document.createElement("span");
    tag.className = "playing-tag";
    tag.textContent = "▶ playing";
    u.appendChild(tag);
  }
  u.appendChild(document.createTextNode(url));
  u.title = url;

  const dl = document.createElement("button");
  dl.textContent = kind.toUpperCase();
  dl.title = "Save file";
  dl.onclick = () => send({ type: "DOWNLOAD", url, filename: buildFilename(url) });

  const cp = document.createElement("button");
  cp.className = "ghost";
  cp.textContent = "Copy";
  cp.onclick = () => copyText(url, cp);

  row.append(u, dl, cp);
  return row;
}

function empty(html) {
  const d = document.createElement("div");
  d.className = "empty";
  d.innerHTML = html;
  return d;
}

// ---------- Recording meta card ----------
function renderRecCard() {
  const el = $("recCard");
  el.innerHTML = "";
  if (state.pageType !== "recording" || !state.meta.title) return;
  const card = document.createElement("div");
  card.className = "rec-card";
  const img = document.createElement("img");
  img.src = state.meta.cover || "";
  img.alt = "";
  img.onerror = () => { img.style.display = "none"; };
  const info = document.createElement("div");
  info.innerHTML = `
    <div class="rec-title">${escapeHtml(state.meta.title || "")}</div>
    <div class="rec-singer">${escapeHtml(state.meta.singers || "")}</div>
    <div class="rec-stats">
      ${state.meta.plays ? `<span>▶ ${num(state.meta.plays)} plays</span>` : ""}
      ${state.meta.loves ? `<span>♥ ${num(state.meta.loves)} loves</span>` : ""}
      ${state.meta.timestamp ? `<span>${escapeHtml(state.meta.timestamp)}</span>` : ""}
    </div>
  `;
  card.append(img, info);
  el.appendChild(card);
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}

// ---------- Media pane ----------
function renderMedia() {
  $("pageTitle").textContent = sanitize(state.meta.title || "Current page");
  $("pageType").textContent = ({
    recording: "Recording",
    playlist:  "Playlist",
    profile:   "Profile",
    other:     "Page",
  })[state.pageType];

  const dA = $("dotAudio"), dV = $("dotVideo");
  const cA = $("cntAudio"), cV = $("cntVideo");
  dA.classList.toggle("on", state.audio.length > 0);
  dV.classList.toggle("on", state.video.length > 0);
  cA.textContent = state.audio.length;
  cV.textContent = state.video.length;
  cA.classList.toggle("hidden", state.audio.length === 0);
  cV.classList.toggle("hidden", state.video.length === 0);

  renderRecCard();

  const aL = $("audioList"), vL = $("videoList");
  aL.innerHTML = ""; vL.innerHTML = "";
  if (!state.audio.length) aL.appendChild(empty("No audio detected yet.<br/><b>Press play</b> on the performance."));
  else state.audio.forEach((u) => aL.appendChild(mediaRow(u, u.match(/\.mp3/i) ? "mp3" : "m4a")));

  if (!state.video.length) vL.appendChild(empty("No video detected.<br/>If this is <b>audio-only</b>, that's expected."));
  else state.video.forEach((u) => vL.appendChild(mediaRow(u, u.match(/\.webm/i) ? "webm" : "mp4")));

  // Up next
  const upSec = $("upNextSection");
  if (state.upNext.length) {
    upSec.style.display = "block";
    const list = $("upNextList");
    list.innerHTML = "";
    state.upNext.slice(0, 8).forEach((it) => list.appendChild(tileRow(it, "Grab")));
  } else {
    upSec.style.display = "none";
  }
}

// ---------- Tile row (playlist/profile/upnext) ----------
function tileRow(item, actionLabel = "Grab", isPlaylistTile = false) {
  const row = document.createElement("div");
  row.className = "tile";

  const thumb = document.createElement("div");
  thumb.className = "tile-thumb";
  if (item.thumbnail) {
    const img = document.createElement("img");
    img.src = item.thumbnail;
    img.style.cssText = "width:100%;height:100%;object-fit:cover;";
    img.loading = "lazy";
    img.onerror = () => { thumb.innerHTML = "♪"; };
    thumb.appendChild(img);
  } else thumb.textContent = "♪";

  const meta = document.createElement("div");
  meta.className = "tile-meta";
  const chips = [];
  if (item.singer) chips.push(`<span class="chip">${escapeHtml(item.singer)}</span>`);
  if (item.plays)  chips.push(`<span class="chip">▶ ${num(item.plays)}</span>`);
  if (item.loves)  chips.push(`<span class="chip">♥ ${num(item.loves)}</span>`);
  if (item.count)  chips.push(`<span class="chip">${num(item.count)} tracks</span>`);
  meta.innerHTML = `
    <div class="tile-title">${escapeHtml(item.title || "Untitled")}</div>
    <div class="tile-sub">${chips.join("")}</div>
  `;

  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;flex-direction:column;gap:4px;";
  const act = document.createElement("button");
  act.className = "tiny";
  if (isPlaylistTile) {
    // Playlist-of-playlists tile → just open it
    act.textContent = "Open";
    act.onclick = () => send({ type: "OPEN_TAB", url: item.url, active: true });
    wrap.append(act);
  } else {
    // Recording tile → primary = Download (queue + run), secondary = Open
    act.textContent = "⬇ Download";
    act.onclick = async () => {
      act.disabled = true;
      act.textContent = "Downloading…";
      await send({ type: "QUEUE_ADD", items: [item] });
      await send({ type: "QUEUE_RUN" });
      refreshQueue();
      setTimeout(() => { act.textContent = "✓ Started"; }, 300);
    };
    const queueBtn = document.createElement("button");
    queueBtn.textContent = "+ Queue";
    queueBtn.className = "ghost tiny";
    queueBtn.onclick = () => send({ type: "QUEUE_ADD", items: [item] })
      .then(() => { queueBtn.textContent = "✓ Queued"; refreshQueue(); });
    const open = document.createElement("button");
    open.textContent = "Open";
    open.className = "ghost tiny";
    open.onclick = () => send({ type: "OPEN_TAB", url: item.url, active: false });
    wrap.append(act, queueBtn, open);
  }


  row.append(thumb, meta, wrap);
  return row;
}

// ---------- Playlist pane ----------
function filterSort(items, q, sort) {
  const query = q.trim().toLowerCase();
  let out = query
    ? items.filter((it) => (it.title || "").toLowerCase().includes(query) || (it.singer || "").toLowerCase().includes(query))
    : [...items];
  const parse = (v) => parseFloat(String(v || "").replace(/[^\d.]/g, "")) || 0;
  if (sort === "plays") out.sort((a, b) => parse(b.plays) - parse(a.plays));
  else if (sort === "loves") out.sort((a, b) => parse(b.loves) - parse(a.loves));
  else if (sort === "title") out.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  return out;
}

function renderPlaylist() {
  const items = filterSort(state.playlist, state.plSearch, state.plSort);
  $("plCount").textContent = items.length;
  const badge = $("badgePlaylist");
  badge.textContent = state.playlist.length;
  $("tabPlaylist").classList.toggle("hidden", state.playlist.length === 0);

  const list = $("plList"); list.innerHTML = "";
  if (!items.length) {
    list.appendChild(empty(state.playlist.length
      ? "No matches for your search."
      : "No playlist detected.<br/>Open a Smule <b>/playlist/</b> URL."));
    $("plLoadMore").classList.add("hidden");
    return;
  }
  const visible = items.slice(0, state.plShown);
  visible.forEach((it) => list.appendChild(tileRow(it, "Queue")));
  const more = $("plLoadMore");
  if (items.length > state.plShown) {
    more.classList.remove("hidden");
    more.textContent = `Load more (${items.length - state.plShown} remaining)`;
  } else more.classList.add("hidden");
}

// ---------- Profile pane ----------
function renderProfile() {
  const isRec = state.prTab === "recordings";
  const src = isRec ? state.profileRecordings : state.profilePlaylists;
  const items = filterSort(src, state.prSearch, "default");
  $("prCount").textContent = items.length;
  const total = state.profileRecordings.length + state.profilePlaylists.length;
  $("badgeProfile").textContent = total;
  $("tabProfile").classList.toggle("hidden", total === 0);
  $("prQueueAll").style.display = isRec ? "" : "none";

  const list = $("prList"); list.innerHTML = "";
  if (!items.length) {
    list.appendChild(empty(state.pageType === "profile"
      ? `No ${isRec ? "recordings" : "playlists"} found on this profile.`
      : "Open a Smule user profile (e.g. <b>smule.com/username</b>)."));
    $("prLoadMore").classList.add("hidden");
    return;
  }
  const visible = items.slice(0, state.prShown);
  visible.forEach((it) => list.appendChild(tileRow(it, isRec ? "Queue" : "Open", !isRec)));
  const more = $("prLoadMore");
  if (items.length > state.prShown) {
    more.classList.remove("hidden");
    more.textContent = `Load more (${items.length - state.prShown} remaining)`;
  } else more.classList.add("hidden");
}

// ---------- Queue pane ----------
async function refreshQueue() {
  const r = await send({ type: "QUEUE_GET" });
  const q = r?.queue || [];
  const badge = $("badgeQueue");
  const pending = q.filter((x) => x.status === "pending" || x.status === "running").length;
  if (pending > 0) { badge.classList.remove("hidden"); badge.textContent = pending; }
  else badge.classList.add("hidden");
  $("qStats").textContent = `${q.length} total · ${q.filter((x) => x.status === "done").length} done · ${pending} left`;
  const list = $("qList"); list.innerHTML = "";
  if (!q.length) {
    list.appendChild(empty("Queue is empty.<br/>Add items from Playlist or Profile tabs."));
    return;
  }
  q.slice().reverse().forEach((it) => {
    const row = document.createElement("div");
    row.className = `q-item status-${it.status}`;
    const thumb = document.createElement("div");
    thumb.className = "q-thumb";
    if (it.thumbnail) {
      const img = document.createElement("img");
      img.src = it.thumbnail; img.style.cssText = "width:100%;height:100%;object-fit:cover;";
      img.onerror = () => { thumb.textContent = "♪"; };
      thumb.appendChild(img);
    } else thumb.textContent = "♪";
    const meta = document.createElement("div");
    meta.style.minWidth = "0";
    meta.innerHTML = `
      <div class="q-title">${escapeHtml(it.title || it.url)}</div>
      <div class="tile-sub">${it.singer ? `<span class="chip">${escapeHtml(it.singer)}</span>` : ""}${it.error ? `<span class="chip" style="background:#FFE7E1">${escapeHtml(it.error)}</span>` : ""}</div>
    `;
    const right = document.createElement("div");
    right.style.cssText = "display:flex;flex-direction:column;gap:4px;align-items:flex-end";
    const badge = document.createElement("span");
    badge.className = `q-status status-${it.status}`;
    badge.textContent = it.status;
    const rm = document.createElement("button");
    rm.textContent = "✕"; rm.className = "ghost tiny";
    rm.onclick = async () => { await send({ type: "QUEUE_REMOVE", id: it.id }); refreshQueue(); };
    right.append(badge, rm);
    row.append(thumb, meta, right);
    list.appendChild(row);
  });
}

// ---------- Export ----------
function exportMenu(items, filenameBase) {
  const choice = prompt("Export format? Type: m3u, csv, or json", "m3u");
  if (!choice) return;
  let content = "", ext = "txt", mime = "text/plain";
  if (choice === "m3u") {
    content = "#EXTM3U\n" + items.map((it) => `#EXTINF:-1,${it.title || ""}${it.singer ? " - " + it.singer : ""}\n${it.url}`).join("\n");
    ext = "m3u"; mime = "audio/x-mpegurl";
  } else if (choice === "csv") {
    content = "title,singer,plays,loves,url\n" +
      items.map((it) => [it.title, it.singer, it.plays, it.loves, it.url].map((v) => `"${String(v || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    ext = "csv"; mime = "text/csv";
  } else {
    content = JSON.stringify(items, null, 2);
    ext = "json"; mime = "application/json";
  }
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  chrome.downloads.download({ url, filename: `${sanitize(filenameBase)}.${ext}`, saveAs: true });
}

// ---------- Tab switching ----------
function setupTabs() {
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b === btn));
      const t = btn.dataset.tab;
      ["Media", "Playlist", "Profile", "Queue"].forEach((n) =>
        $("pane" + n).classList.toggle("active", n.toLowerCase() === t),
      );
      if (t === "queue") refreshQueue();
    };
  });
}

// ---------- Settings drawer ----------
async function openDrawer() {
  const s = await send({ type: "SETTINGS_GET" });
  state.settings = s;
  $("setAutoName").checked = !!s.autoName;
  $("setAskSaveAs").checked = !!s.askSaveAs;
  document.querySelectorAll('input[name="fmt"]').forEach((r) => (r.checked = r.value === s.preferredFormat));
  $("drawer").classList.add("open");
}
async function patchSettings(patch) {
  const s = await send({ type: "SETTINGS_SET", patch });
  state.settings = s;
}

// ---------- Main ----------
async function main() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;
  state.tabId = tab.id;

  state.settings = await send({ type: "SETTINGS_GET" });

  try { chrome.tabs.sendMessage(tab.id, { type: "REQUEST_RESCAN" }); } catch {}

  const poll = async () => {
    const r = await send({ type: "GET_STATE", tabId: tab.id });
    if (!r) return;
    state.pageType = r.pageType || "other";
    state.meta = r.meta || {};
    state.audio = r.audio || [];
    state.video = r.video || [];
    state.currentSrc = r.currentSrc || "";
    state.playlist = r.playlist || [];
    state.profileRecordings = r.profileRecordings || [];
    state.profilePlaylists = r.profilePlaylists || [];
    state.upNext = r.upNext || [];
    renderMedia();
    renderPlaylist();
    renderProfile();
  };

  await poll();
  setupTabs();
  refreshQueue();

  // Auto-switch to relevant tab
  if (state.pageType === "playlist") $("tabPlaylist").click();
  else if (state.pageType === "profile") $("tabProfile").click();

  // Event wiring
  $("copyAllAudio").onclick = (e) => copyText(state.audio.join("\n"), e.target);
  $("copyAllVideo").onclick = (e) => copyText(state.video.join("\n"), e.target);
  $("queueUpNext").onclick = async () => {
    await send({ type: "QUEUE_ADD", items: state.upNext });
    refreshQueue();
  };

  $("plSearch").oninput = (e) => { state.plSearch = e.target.value; state.plShown = 10; renderPlaylist(); };
  $("plSort").onchange   = (e) => { state.plSort = e.target.value; renderPlaylist(); };
  $("plLoadMore").onclick = () => { state.plShown += 10; renderPlaylist(); try { chrome.tabs.sendMessage(tab.id, { type: "REQUEST_AUTOSCROLL" }); } catch {} };
  $("plQueueAll").onclick = async () => {
    const items = filterSort(state.playlist, state.plSearch, state.plSort);
    await send({ type: "QUEUE_ADD", items });
    refreshQueue();
    $("tabQueue").click();
  };
  $("plCopyAll").onclick = (e) => copyText(state.playlist.map((i) => i.url).join("\n"), e.target);
  $("plExport").onclick  = () => exportMenu(state.playlist, state.meta.playlistTitle || "smule-playlist");

  $("prSearch").oninput = (e) => { state.prSearch = e.target.value; state.prShown = 10; renderProfile(); };
  $("prTab").onchange   = (e) => { state.prTab = e.target.value; state.prShown = 10; renderProfile(); };
  $("prLoadMore").onclick = () => { state.prShown += 10; renderProfile(); try { chrome.tabs.sendMessage(tab.id, { type: "REQUEST_AUTOSCROLL" }); } catch {} };
  $("prQueueAll").onclick = async () => {
    await send({ type: "QUEUE_ADD", items: state.profileRecordings });
    refreshQueue();
    $("tabQueue").click();
  };
  $("prExport").onclick = () => exportMenu(
    state.prTab === "recordings" ? state.profileRecordings : state.profilePlaylists,
    (state.meta.ownerName || "smule-profile") + "-" + state.prTab,
  );

  $("qRun").onclick   = async () => { await send({ type: "QUEUE_RUN" }); refreshQueue(); };
  $("qClear").onclick = async () => { if (confirm("Clear the entire queue?")) { await send({ type: "QUEUE_CLEAR" }); refreshQueue(); } };

  $("btnSettings").onclick  = openDrawer;
  $("closeDrawer").onclick  = () => $("drawer").classList.remove("open");
  $("setAutoName").onchange = (e) => patchSettings({ autoName: e.target.checked });
  $("setAskSaveAs").onchange = (e) => patchSettings({ askSaveAs: e.target.checked });
  document.querySelectorAll('input[name="fmt"]').forEach((r) => {
    r.onchange = () => patchSettings({ preferredFormat: r.value });
  });

  // Live refresh every 1.5s
  setInterval(async () => { await poll(); refreshQueue(); }, 1500);
}

main();
