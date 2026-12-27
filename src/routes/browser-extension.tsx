import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "../components/site/PageHeader";
import {
  Chrome, Download, Package, Play, MousePointerClick,
  ListMusic, Radar, Layers, Copy, ShieldCheck, Zap, Video, Music,
  ArrowRight, CheckCircle2, Sparkles,
} from "lucide-react";
const extensionZip = { url: "/smule-downloader-extension.zip" };

export const Route = createFileRoute("/browser-extension")({
  head: () => ({
    meta: [
      { title: "Smule Downloader Chrome Extension v1.1 — MP3, MP4 & Playlists" },
      { name: "description", content: "Free Chrome extension that grabs direct MP3/MP4 CDN links from any Smule performance — plus bulk playlist scraping and live media detection." },
      { property: "og:title", content: "Smule Downloader Chrome Extension v1.1" },
      { property: "og:description", content: "One-click MP3/MP4 downloads, playlist bulk grab, live detection dots — straight from Smule's CDN." },
      { property: "og:url", content: "/browser-extension" },
    ],
    links: [{ rel: "canonical", href: "/browser-extension" }],
  }),
  component: ExtPage,
});

function download() {
  const a = document.createElement("a");
  a.href = extensionZip.url;
  a.download = "smule-downloader-extension.zip";
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const FEATURES = [
  {
    icon: Radar,
    title: "Live media detection",
    desc: "Two pulsing dots in the popup light up green the moment Smule's player fetches audio or video. No guessing.",
    tag: "NEW · v1.1",
  },
  {
    icon: ListMusic,
    title: "Playlist bulk scraper",
    desc: "Open any smule.com/playlist/… page — the extension auto-scrolls, collects every performance, and shows them with thumbnails.",
    tag: "NEW · v1.1",
  },
  {
    icon: Layers,
    title: "Load more, 10 at a time",
    desc: "Long playlists stay tidy. Click 'Load more' to reveal the next batch — with a live remaining-count.",
    tag: "NEW · v1.1",
  },
  {
    icon: Video,
    title: "Video URL capture",
    desc: "Uses chrome.webRequest to grab the MP4 CDN link Smule loads dynamically — something server-side scrapers can't do.",
  },
  {
    icon: Music,
    title: "Original audio quality",
    desc: "Downloads the exact M4A/MP3 Smule serves to your speakers. No transcoding, no re-encoding, no quality loss.",
  },
  {
    icon: Copy,
    title: "Copy CDN link",
    desc: "One-tap copy button next to every detected URL — for scripts, download managers, or archiving.",
  },
  {
    icon: MousePointerClick,
    title: "One-click Grab from playlist",
    desc: "Each playlist row has a Grab button that opens the performance and auto-captures its CDN URLs.",
  },
  {
    icon: ShieldCheck,
    title: "Zero tracking",
    desc: "No analytics, no accounts, no external servers. Everything runs locally in your browser.",
  },
  {
    icon: Zap,
    title: "Instant, no waiting",
    desc: "Media appears in the popup the second Smule loads it. Real-time polling keeps the list fresh.",
  },
];

const STEPS = [
  "Download and unzip the file above.",
  "Open chrome://extensions in your browser.",
  "Turn on Developer mode (top-right toggle).",
  "Click Load unpacked and pick the unzipped folder.",
  "Open any smule.com/recording/… or /playlist/… page.",
  "Press play (or wait for the playlist to load) — click the extension icon.",
];

function ExtPage() {
  return (
    <>
      <PageHeader
        eyebrow="Browser extension · v1.1"
        title="Save from Smule.com in a click."
        description="A tiny Chromium extension that grabs Smule's own CDN URLs — for a single performance or an entire playlist — the moment they load."
      />

      <section className="mx-auto max-w-5xl px-6 pb-24">
        {/* Hero download card */}
        <div className="relative border-2 border-foreground bg-card p-6 shadow-[8px_8px_0_0_var(--foreground)] md:p-10">
          <div className="absolute -top-3 right-6 border-2 border-foreground bg-primary px-3 py-1 font-display text-[10px] uppercase tracking-widest text-primary-foreground shadow-[3px_3px_0_0_var(--foreground)]">
            <Sparkles className="mr-1 inline h-3 w-3" /> New · Playlist support
          </div>
          <div className="flex flex-col items-center gap-4 text-center">
            <Package className="h-12 w-12 text-primary" />
            <h2 className="font-display text-2xl uppercase tracking-wide md:text-3xl">
              Smule Downloader v1.1.0
            </h2>
            <p className="max-w-xl text-sm text-foreground/70">
              Works in Chrome, Edge, Brave, Arc and any Chromium browser. Unpacked install — no store review needed.
            </p>
            <button
              onClick={download}
              className="inline-flex items-center gap-2 border-2 border-foreground bg-primary px-6 py-3 font-display text-xs uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--foreground)]"
            >
              <Download className="h-4 w-4" /> Download .zip
            </button>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-[10px] font-display uppercase tracking-widest text-foreground/60">
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-primary" /> Free forever</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-primary" /> No sign-up</span>
              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-primary" /> Zero tracking</span>
            </div>
          </div>
        </div>

        {/* What's new */}
        <div className="mt-12">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <div className="font-display text-[10px] uppercase tracking-[0.25em] text-primary">What's new</div>
              <h2 className="mt-1 font-display text-2xl font-bold uppercase md:text-3xl">v1.1 highlights</h2>
            </div>
            <span className="border-2 border-foreground bg-secondary px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-widest">
              Jul 2026
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {FEATURES.slice(0, 3).map(({ icon: I, title, desc, tag }) => (
              <div
                key={title}
                className="relative border-2 border-foreground bg-card p-5 shadow-[4px_4px_0_0_var(--foreground)]"
              >
                {tag && (
                  <span className="absolute -top-2 right-3 border-2 border-foreground bg-primary px-2 py-0.5 font-display text-[9px] uppercase tracking-widest text-primary-foreground">
                    {tag}
                  </span>
                )}
                <I className="h-6 w-6 text-primary" />
                <h3 className="mt-3 font-display text-base uppercase">{title}</h3>
                <p className="mt-1 text-sm text-foreground/70">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* All features */}
        <div className="mt-12">
          <h2 className="mb-6 font-display text-2xl font-bold uppercase md:text-3xl">Every feature, in one popup</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {FEATURES.slice(3).map(({ icon: I, title, desc }) => (
              <div key={title} className="border-2 border-foreground bg-card p-5">
                <I className="h-6 w-6 text-primary" />
                <h3 className="mt-3 font-display text-base uppercase">{title}</h3>
                <p className="mt-1 text-sm text-foreground/70">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Playlist workflow */}
        <div className="mt-12 border-2 border-foreground bg-secondary p-6 shadow-[6px_6px_0_0_var(--foreground)] md:p-8">
          <div className="flex items-center gap-3">
            <ListMusic className="h-8 w-8 text-primary" />
            <div>
              <div className="font-display text-[10px] uppercase tracking-[0.25em] text-primary">Playlist workflow</div>
              <h2 className="font-display text-xl uppercase md:text-2xl">Bulk grab, one by one</h2>
            </div>
          </div>
          <ol className="mt-6 grid gap-3 md:grid-cols-4">
            {[
              "Open any smule.com/playlist/… URL",
              "Extension auto-scrolls & collects every performance",
              "Click the icon → Playlist tab shows all items",
              "Hit Grab → performance opens, media captured",
            ].map((s, i) => (
              <li key={s} className="border-2 border-foreground bg-card p-4">
                <span className="grid h-7 w-7 place-items-center border-2 border-foreground bg-primary font-display text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <p className="mt-3 text-xs">{s}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Install */}
        <div className="mt-12 border-2 border-foreground bg-card p-8">
          <h2 className="font-display text-2xl font-bold uppercase">Install in 60 seconds</h2>
          <ol className="mt-6 space-y-4 text-sm">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="grid h-7 w-7 shrink-0 place-items-center border-2 border-foreground bg-primary text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>

        {/* Compatibility strip */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="border-2 border-foreground bg-card p-5">
            <Chrome className="h-6 w-6 text-primary" />
            <h3 className="mt-3 font-display text-base uppercase">Chromium browsers</h3>
            <p className="mt-1 text-sm text-foreground/70">Chrome, Edge, Brave, Arc, Opera, Vivaldi.</p>
          </div>
          <div className="border-2 border-foreground bg-card p-5">
            <Play className="h-6 w-6 text-primary" />
            <h3 className="mt-3 font-display text-base uppercase">Auto-detect on play</h3>
            <p className="mt-1 text-sm text-foreground/70">Watches network for Smule CDN media URLs.</p>
          </div>
          <div className="border-2 border-foreground bg-card p-5">
            <MousePointerClick className="h-6 w-6 text-primary" />
            <h3 className="mt-3 font-display text-base uppercase">One-click save</h3>
            <p className="mt-1 text-sm text-foreground/70">MP3 for audio, MP4 for video — original quality.</p>
          </div>
        </div>

        {/* CTA back */}
        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <p className="font-display text-xs uppercase tracking-widest text-foreground/70">
            Prefer the web tool? No install needed.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 border-2 border-foreground bg-foreground px-6 py-3 font-display text-xs uppercase tracking-wider text-background shadow-[4px_4px_0_0_var(--primary)] transition hover:-translate-y-0.5"
          >
            Use the web downloader <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
