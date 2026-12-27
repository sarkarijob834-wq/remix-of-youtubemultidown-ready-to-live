import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Zap, Shield, Music, Video, Download, ArrowRight, Star, Check,
  Sparkles, Globe, Chrome, Smartphone, Plus, Minus, Link2, Loader2,
  Play, Heart, Headphones, Radio, Mic2, Clock, Users, TrendingUp,
  ListMusic, Radar, MousePointerClick, Copy, BookOpen, Calendar,
} from "lucide-react";

import { posts } from "../lib/blog-posts";

import { Downloader } from "../components/site/Downloader";

import cardAudio from "../assets/card-audio.webp";
import cardVideo from "../assets/card-video.webp";
import cardCollection from "../assets/card-collection.webp";
import sectionCassette from "../assets/section-cassette.webp";
import sectionSinger from "../assets/section-singer.webp";
import sectionDevices from "../assets/section-devices.webp";
import sectionStudio from "../assets/section-studio.webp";
import sectionCommunity from "../assets/section-community.webp";

const faqs = [
  ["Is Smule Downloader free?", "Yes. The free tier lets you save unlimited previews in demo mode. Pro adds priority quality options and bulk history export."],
  ["Do I need an account?", "No. Paste a link and go — your history is stored privately in your browser."],
  ["Which formats are supported?", "MP3 (audio only) and MP4 (video with audio). M4A and WAV on Pro."],
  ["Does this work on mobile?", "Yes. Install it from your browser menu on iOS or Android as a PWA."],
  ["Where are my files stored?", "In demo mode, previews are held in memory. History is local — nothing is uploaded."],
  ["Is my link kept private?", "Yes. We never log or store the URLs you paste."],
  ["Do you offer a browser extension?", "Yes. Chrome, Edge, and Firefox extensions are on the extension page."],
  ["What quality do I get?", "Exactly what Smule serves. We resolve the direct CDN link from Smule's own servers and pass it to you — no transcoding, no quality changes."],
  ["Do you host the downloads?", "No. For site safety and to respect Smule's platform, we never re-host files. We only surface the direct CDN URL Smule already streams to your browser."],
] as const;

const testimonials = [
  { name: "AMELIA R.", role: "Karaoke lover", quote: "Finally, a Smule downloader that doesn't look like it was built in 2011.", city: "London" },
  { name: "MARCUS L.", role: "Vocal coach", quote: "I archive student performances weekly. The preview card is a nice touch.", city: "Boston" },
  { name: "PRIYA S.", role: "Content creator", quote: "The typography. The color. The vibes. It just works.", city: "Mumbai" },
  { name: "KENJI T.", role: "Duet enthusiast", quote: "Been using this for months. Never let me down.", city: "Osaka" },
] as const;

const modes = [
  { n: "01", tag: "FOR SINGERS", title: "AUDIO GRAB", desc: "Save your covers as pristine MP3 with metadata preserved.", to: "/audio-downloader" as const, img: cardAudio, rotate: "-rotate-2" },
  { n: "02", tag: "FOR CREATORS", title: "VIDEO GRAB", desc: "Grab full HD duet videos with synced audio, ready to reshare.", to: "/video-downloader" as const, img: cardVideo, rotate: "rotate-1" },
  { n: "03", tag: "COMING SOON · IN DEVELOPMENT", title: "PROFILE GRAB", desc: "Bulk profile archiving is still under construction — not fully working yet. Preview the flow.", to: "/profile-downloader" as const, img: cardCollection, rotate: "-rotate-1" },
];

const genres = [
  "POP", "R&B", "ROCK", "COUNTRY", "K-POP", "LATIN", "JAZZ", "GOSPEL",
  "INDIE", "BOLLYWOOD", "OPM", "MANDOPOP", "CLASSICAL", "HIP-HOP",
];

const trending = [
  { rank: "01", title: "PERFECT (DUET)", artist: "@karaoke_star", saves: "12.4K", time: "4:23" },
  { rank: "02", title: "MY HEART WILL GO ON", artist: "@nightingale", saves: "9.8K", time: "4:41" },
  { rank: "03", title: "SHALLOW", artist: "@midnight_choir", saves: "8.1K", time: "3:36" },
  { rank: "04", title: "GOLDEN HOUR", artist: "@velvet_voice", saves: "7.6K", time: "3:29" },
  { rank: "05", title: "BOHEMIAN RHAPSODY", artist: "@queenbee", saves: "6.9K", time: "5:55" },
  { rank: "06", title: "TENNESSEE WHISKEY", artist: "@backporch", saves: "5.4K", time: "4:52" },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smule Downloader — Save Smule Songs, MP3 & Videos | Smule Downloader" },
      { name: "description", content: "Smule Downloader is a free Smule downloader — paste any Smule link to grab Smule songs, Smule MP3 audio and Smule videos, streamed directly from Smule's own CDN." },
      { name: "keywords", content: "smule downloader, smule song downloader, smule song download, smule video downloader, smule mp3 download, smule mp3 downloader, download smule songs, smule music downloader, smule audio downloader, save smule performance" },
      { property: "og:title", content: "Smule Downloader — Save Smule Songs, MP3 & Videos | Smule Downloader" },
      { property: "og:description", content: "Smule Downloader is a free Smule downloader — paste any Smule link to grab Smule songs, Smule MP3 audio and Smule videos, streamed directly from Smule's own CDN." },
      { property: "og:url", content: "/" },
      { property: "og:image", content: "/og-cover.webp" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "640" },
      { name: "twitter:image", content: "/og-cover.webp" },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Smule Downloader",
          applicationCategory: "MultimediaApplication",
          operatingSystem: "Web, iOS, Android",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          aggregateRating: { "@type": "AggregateRating", ratingValue: "4.8", reviewCount: "2143" },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map(([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }),
      },
    ],
  }),
  component: Home,
});

function useCountUp(target: number, duration = 1400) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return n;
}

function Counter({ value, suffix, label }: { value: number; suffix?: string; label: string }) {
  const n = useCountUp(value);
  return (
    <div className="border-2 border-foreground bg-background p-3 text-center shadow-[3px_3px_0_0_var(--foreground)] sm:p-5 sm:text-left sm:border-0 sm:bg-transparent sm:shadow-none">
      <div className="font-display text-xl uppercase leading-none sm:text-5xl md:text-6xl lg:text-7xl">
        {n.toLocaleString()}{suffix}
      </div>
      <p className="mt-1.5 font-display text-[9px] uppercase tracking-widest text-body-muted sm:mt-2 sm:text-xs">{label}</p>
    </div>
  );
}

function Marquee({ items }: { items: string[] }) {
  return (
    <div className="overflow-hidden border-y-2 border-foreground bg-secondary py-3">
      <div className="flex whitespace-nowrap font-display text-xl uppercase [animation:scroll_45s_linear_infinite] md:text-2xl">
        {Array.from({ length: 4 }).map((_, i) => (
          <span key={i} className="mx-4 flex items-center gap-4">
            {items.map((t) => (
              <span key={t} className="flex items-center gap-4">
                {t} <span className="text-primary">✦</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

// Compact hero-only URL form: validates a Smule link, then scrolls to the on-page downloader
function HeroQuickForm() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = url.trim();
    if (!/^(https?:\/\/)?(www\.)?smule\.com\/.+/i.test(v)) {
      setErr("Please paste a valid smule.com link.");
      return;
    }
    setErr(null);
    setLoading(true);
    // Handoff to the full downloader section on this page with the link prefilled
    try { sessionStorage.setItem("smulegrab:pending-url", v); } catch { /* no-op */ }
    setTimeout(() => {
      const el = document.getElementById("downloader");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      setLoading(false);
    }, 250);
  };

  return (
    <form
      onSubmit={submit}
      className="mt-8 border-2 border-foreground bg-background p-3 shadow-[6px_6px_0_0_var(--foreground)] sm:p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div className="flex flex-1 items-center gap-3 border-2 border-foreground bg-secondary px-4">
          <Link2 className="h-5 w-5 shrink-0 text-body" />
          <input
            value={url}
            onChange={(e) => { setUrl(e.target.value); if (err) setErr(null); }}
            placeholder="Paste a smule.com link..."
            aria-label="Smule performance URL"
            className="w-full bg-transparent py-3.5 font-display text-sm uppercase tracking-wider text-foreground placeholder:text-foreground/40 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 border-2 border-foreground bg-primary px-6 py-3.5 font-display text-sm uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5 disabled:opacity-70"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {loading ? "GRABBING..." : "GRAB IT"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 font-display text-[10px] uppercase tracking-widest text-foreground/60">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {err ?? "MP3 · MP4 · NO SIGNUP"}
        </span>
        <span>PRIVATE · FREE</span>
      </div>
    </form>
  );
}

const heroTracks = [
  { title: "GOLDEN HOUR", who: "@velvet_voice", city: "TOKYO · JP", time: "03:29", tag: "AUDIO · CDN" },
  { title: "PERFECT DUET", who: "@karaoke_star", city: "PARIS · FR", time: "04:23", tag: "VIDEO · CDN" },
  { title: "SHALLOW", who: "@midnight_choir", city: "AUSTIN · US", time: "03:36", tag: "AUDIO · CDN" },
  { title: "MY HEART", who: "@nightingale", city: "SEOUL · KR", time: "04:41", tag: "VIDEO · CDN" },
];

function useRotator(length: number, ms = 2600) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % length), ms);
    return () => clearInterval(id);
  }, [length, ms]);
  return i;
}

function HeroAnimatedStack() {
  const idx = useRotator(heroTracks.length);
  const current = heroTracks[idx];
  const bars = 28;

  return (
    <div className="relative mx-auto w-full max-w-[520px] overflow-hidden pr-10 sm:pr-0 sm:overflow-visible">
      {/* Offset shadow layer */}
      <div className="absolute -left-3 -top-3 h-full w-full border-2 border-foreground bg-foreground" />

      {/* Stacked back cards (rotating) */}
      <div className="relative">

        {heroTracks.map((t, i) => {
          const delta = (i - idx + heroTracks.length) % heroTracks.length;
          const isFront = delta === 0;
          const translate = delta === 0 ? 0 : delta === 1 ? 14 : delta === 2 ? 26 : 38;
          const rotate = delta === 0 ? 0 : delta === 1 ? 2.5 : delta === 2 ? -2 : 3.5;
          const scale = delta === 0 ? 1 : 1 - delta * 0.03;
          return (
            <div
              key={t.title}
              aria-hidden={!isFront}
              className="absolute inset-0 border-2 border-foreground bg-background transition-all duration-700 ease-out"
              style={{
                transform: `translate(${translate}px, ${translate * 0.6}px) rotate(${rotate}deg) scale(${scale})`,
                zIndex: heroTracks.length - delta,
                opacity: delta > 2 ? 0 : 1,
                boxShadow: isFront ? "6px 6px 0 0 var(--foreground)" : "none",
              }}
            >
              {/* Card top: cover art with animated gradient */}
              <div className="relative aspect-[4/3] w-full overflow-hidden border-b-2 border-foreground">
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "conic-gradient(from 210deg at 30% 30%, var(--primary) 0deg, var(--secondary) 120deg, var(--sand) 220deg, var(--primary) 360deg)",
                    filter: "saturate(1.05)",
                  }}
                />
                {/* Bold overlay glyphs */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="grid h-24 w-24 place-items-center border-2 border-foreground bg-background shadow-[4px_4px_0_0_var(--foreground)]">
                    <Play className="h-9 w-9 fill-foreground text-foreground" />
                  </div>
                </div>
                {/* Corner tickers */}
                <span className="absolute left-3 top-3 border-2 border-foreground bg-background px-2 py-1 font-display text-[10px] uppercase tracking-widest">
                  №{String(i + 1).padStart(2, "0")}
                </span>
                <span className="absolute right-3 top-3 flex items-center gap-1 border-2 border-foreground bg-primary px-2 py-1 font-display text-[10px] uppercase tracking-widest text-primary-foreground">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-foreground" /> LIVE
                </span>
                <span className="absolute bottom-3 right-3 border-2 border-foreground bg-background px-2 py-1 font-display text-[10px] uppercase tracking-widest">
                  {t.tag}
                </span>
              </div>

              {/* Meta row */}
              <div className="flex items-start justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-display text-lg uppercase leading-none">{t.title}</p>
                  <p className="mt-1 truncate font-display text-[10px] uppercase tracking-widest text-body-muted">
                    {t.who} · {t.city}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs uppercase text-body">{t.time}</span>
              </div>

              {/* Animated waveform */}
              <div className="flex items-end gap-[3px] border-t-2 border-foreground bg-secondary px-4 py-3">
                {Array.from({ length: bars }).map((_, b) => (
                  <span
                    key={b}
                    className="w-[6px] shrink-0 bg-foreground"
                    style={{
                      height: `${18 + Math.abs(Math.sin((b + i) * 0.7)) * 26}px`,
                      animation: isFront ? `hero-bar 1.1s ease-in-out ${b * 0.05}s infinite alternate` : undefined,
                      opacity: isFront ? 1 : 0.4,
                    }}
                  />
                ))}
              </div>

              {/* Progress + status */}
              <div className="border-t-2 border-foreground bg-background">
                <div className="relative h-3 border-b-2 border-foreground bg-background">
                  <div
                    key={`${t.title}-bar`}
                    className="h-full bg-primary"
                    style={{ animation: isFront ? "hero-progress 2.6s linear forwards" : undefined, width: isFront ? undefined : "0%" }}
                  />
                </div>
                <div className="flex items-center justify-between px-4 py-2 font-display text-[10px] uppercase tracking-widest">
                  <span className="flex items-center gap-2">
                    <Download className="h-3 w-3 text-primary" /> GRABBING
                  </span>
                  <span className="text-body-muted">SOURCE · SMULE CDN</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Spacer sized to card */}
        <div className="invisible border-2 border-foreground">
          <div className="aspect-[4/3] w-full" />
          <div className="px-4 py-3"><p className="font-display text-lg leading-none">.</p><p className="mt-1 text-[10px]">.</p></div>
          <div className="px-4 py-3"><div className="h-[44px]" /></div>
          <div className="h-3 border-b-2 border-foreground" />
          <div className="px-4 py-2 text-[10px]">.</div>
        </div>
      </div>

      {/* Floating chips */}
      <div className="absolute -left-6 -top-6 flex h-20 w-20 -rotate-6 flex-col items-center justify-center border-2 border-foreground bg-secondary shadow-[3px_3px_0_0_var(--foreground)] animate-float">
        <span className="font-display text-[10px] uppercase leading-none">QUEUE</span>
        <span className="font-display text-lg uppercase leading-none">{String(idx + 1).padStart(2, "0")}/{heroTracks.length}</span>
      </div>
      <div className="absolute -bottom-4 -right-4 rotate-3 border-2 border-foreground bg-primary px-4 py-2 font-display text-xs uppercase tracking-wider text-primary-foreground shadow-[3px_3px_0_0_var(--foreground)]">
        ✦ NOW SAVING
      </div>
      <div className="absolute -right-3 top-1/3 hidden rotate-[8deg] border-2 border-foreground bg-background px-2 py-1 font-display text-[10px] uppercase tracking-widest shadow-[3px_3px_0_0_var(--foreground)] sm:block">
        ⚡ 2.1s
      </div>
    </div>
  );
}

function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b-2 border-foreground bg-background">
        {/* soft dotted texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "radial-gradient(var(--foreground) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        {/* accent shape */}
        <div className="pointer-events-none absolute -right-16 -top-16 hidden h-64 w-64 rotate-12 border-2 border-foreground bg-secondary shadow-[10px_10px_0_0_var(--foreground)] md:block" />

        <div className="relative mx-auto grid max-w-[1280px] items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pb-20 lg:pt-16">
          <div>
            <span className="inline-flex items-center gap-2 border-2 border-foreground bg-secondary px-3 py-1.5 font-display text-[10px] uppercase tracking-widest shadow-[3px_3px_0_0_var(--foreground)]">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" /> NO LOGIN · NO ADS · CDN STREAM
            </span>

            <h1 className="mt-5 font-display uppercase leading-[0.92] tracking-tight text-[2.6rem] sm:text-[3.4rem] md:text-[4.2rem] lg:text-[4.8rem] xl:text-[5.4rem]">
              GRAB ANY{" "}
              <span className="relative inline-block text-primary">
                SMULE
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-0 h-2 w-full bg-primary/25"
                />
              </span>{" "}
              TRACK.
            </h1>

            <p className="mt-5 max-w-xl text-sm text-body sm:text-base md:text-lg">
              The fastest <strong>Smule downloader</strong> on the web — paste a link to grab
              a <strong>Smule song</strong>, <strong>Smule MP3</strong> or <strong>Smule video</strong>,
              streamed straight from Smule's own CDN.
            </p>

            {/* HERO FORM — lives only in the hero */}
            <Downloader compact />

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-display text-[10px] uppercase tracking-widest text-body-muted">
              <span className="flex items-center gap-1.5"><Check className="h-3 w-3 text-primary" /> 2M+ SAVES</span>
              <span className="flex items-center gap-1.5"><Check className="h-3 w-3 text-primary" /> 4.8/5 RATING</span>
              <span className="flex items-center gap-1.5"><Check className="h-3 w-3 text-primary" /> 100% PRIVATE</span>
              <span className="flex items-center gap-1.5"><Check className="h-3 w-3 text-primary" /> FREE FOREVER</span>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[420px] lg:max-w-[440px]">
            <HeroAnimatedStack />
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <Marquee items={["DIRECT CDN LINK", "NO RE-HOSTING", "NO TRANSCODING", "SOURCE QUALITY", "PRIVATE", "NO ADS", "FREE"]} />

      {/* THREE MODES */}
      <section id="modes" className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ PICK A MODE</span>
            <h2 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
              ONE TOOL.<br /> THREE WAYS.
            </h2>
          </div>
          <p className="max-w-sm text-body">
            Whether you're saving a single duet, a full-HD video, or an entire artist's catalog —
            there's a grab for that.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {modes.map((m) => (
            <Link key={m.n} to={m.to} className={`group block ${m.rotate} transition hover:rotate-0`}>
              <div className="border-2 border-foreground bg-card shadow-[8px_8px_0_0_var(--foreground)] transition group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:shadow-[12px_12px_0_0_var(--foreground)]">
                <div className="relative border-b-2 border-foreground">
                  <img src={m.img} alt={m.title} width={800} height={1000} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                  <span className="absolute left-3 top-3 border-2 border-foreground bg-secondary px-2 py-1 font-display text-[10px] uppercase tracking-wider">
                    №{m.n} · {m.tag}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-2xl uppercase">{m.title}</h3>
                  <p className="mt-2 text-sm text-body">{m.desc}</p>
                  <p className="mt-4 inline-flex items-center gap-1 font-display text-xs uppercase tracking-wider text-primary">
                    OPEN <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ABOUT SMULE DOWNLOADER — SEO keyword-rich intro */}
      <section id="about" className="border-y-2 border-foreground bg-background">
        <div className="mx-auto grid max-w-[1280px] gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ ABOUT SMULE DOWNLOADER</span>
            <h2 className="mt-3 font-display text-[1.75rem] uppercase leading-none break-words sm:text-5xl md:text-5xl">
              THE HONEST<br />
              <span className="text-primary">SMULE<br className="sm:hidden" /> DOWNLOADER.</span>
            </h2>
            <div className="mt-6 inline-flex items-center gap-2 border-2 border-foreground bg-secondary px-3 py-1.5 font-display text-[10px] uppercase tracking-widest shadow-[3px_3px_0_0_var(--foreground)]">
              <Shield className="h-3 w-3 text-primary" /> CDN-ONLY · NO RE-HOSTING
            </div>
          </div>

          <div className="space-y-5 text-base text-body md:text-lg">
            <p>
              <strong>Smule Downloader</strong> is a free, browser-based <strong>Smule downloader</strong> built
              for singers, duet partners and karaoke fans who want to keep the takes that matter.
              Paste any Smule link and the tool acts as a <strong>Smule song downloader</strong>,{" "}
              <strong>Smule MP3 downloader</strong> and <strong>Smule video downloader</strong> in one place.
            </p>
            <p>
              We don't host, transcode or re-encode a single second of audio. Every{" "}
              <strong>Smule song download</strong> and <strong>Smule MP3 download</strong> is resolved
              directly from Smule's own CDN — the same file your browser already streams — so
              quality stays exactly as the original recording artist uploaded it.
            </p>
            <p>
              Whether you're saving a solo cover, archiving a duet, or grabbing a full-HD performance
              video, Smule Downloader keeps the flow simple: <em>paste, preview, save</em>. No account, no
              ads, no tracking — just a clean, respectful way to <strong>download Smule songs</strong>{" "}
              and videos when you need them offline.
            </p>

            <div className="grid gap-3 pt-4 sm:grid-cols-2">
              {[
                { I: Music, t: "Smule MP3 download", d: "Grab audio-only from any public Smule recording." },
                { I: Video, t: "Smule video downloader", d: "Save synced MP4 performances in one click." },
                { I: Shield, t: "Direct from Smule CDN", d: "We never re-host — the link goes straight to Smule." },
                { I: Zap, t: "No login, no ads", d: "Fully private. Paste, preview, save. That's it." },
              ].map(({ I, t, d }) => (
                <div key={t} className="flex items-start gap-3 border-2 border-foreground bg-card p-4">
                  <I className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="font-display text-sm uppercase tracking-wider">{t}</p>
                    <p className="mt-1 text-xs text-body-muted">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* SINGER SPOTLIGHT — image + copy */}
      <section className="border-y-2 border-foreground bg-secondary">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-24 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="relative">
            <div className="absolute -left-3 -top-3 h-full w-full border-2 border-foreground bg-primary" />
            <div className="relative overflow-hidden border-2 border-foreground">
              <img src={sectionSinger} alt="Singer performing into a vintage microphone" width={1200} height={1500} loading="lazy" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="absolute -bottom-5 -right-5 flex items-center gap-2 rotate-2 border-2 border-foreground bg-background px-4 py-3 font-display text-xs uppercase tracking-wider shadow-[4px_4px_0_0_var(--foreground)]">
              <Mic2 className="h-4 w-4 text-primary" /> STUDIO GRADE
            </div>
          </div>
          <div>
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ FOR THE SINGER IN YOU</span>
            <h2 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
              KEEP THE<br /> TAKE THAT<br /> HIT DIFFERENT.
            </h2>
            <p className="mt-6 max-w-lg text-body">
              That one duet at 2am where the harmony finally landed. The birthday cover your niece
              belted with zero fear. Smule Downloader keeps those seconds accessible — the direct link
              comes from Smule's own CDN, so the file is exactly what Smule serves. Nothing
              re-hosted, nothing re-encoded.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { I: Music, t: "Direct CDN link", d: "Resolved straight from Smule's official servers." },
                { I: Video, t: "Untouched file", d: "No transcoding — quality matches the source." },
                { I: Clock, t: "Preview in 2s", d: "See a card before you commit to saving." },
                { I: Heart, t: "Metadata kept", d: "Title, artist, and duration written on file." },
              ].map(({ I, t, d }) => (
                <li key={t} className="flex gap-3 border-2 border-foreground bg-background p-4 shadow-[3px_3px_0_0_var(--foreground)]">
                  <div className="grid h-9 w-9 shrink-0 place-items-center border-2 border-foreground bg-primary text-primary-foreground">
                    <I className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-display text-sm uppercase">{t}</p>
                    <p className="mt-1 text-sm text-body">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FEATURE GRID */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-display text-xs uppercase tracking-widest text-primary">✦ WHY SMULE DOWNLOADER</span>
          <h2 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
            BUILT LIKE<br /> A CASSETTE.
          </h2>
          <p className="mt-6 text-body">Chunky. Reliable. Something you keep on the shelf.</p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div className="relative">
            <img src={sectionCassette} alt="Retro cassette illustration" width={1200} height={1400} loading="lazy" className="w-full border-2 border-foreground shadow-[8px_8px_0_0_var(--foreground)]" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { I: Zap, t: "BLAZING FAST", d: "Fetch and preview in under two seconds." },
              { I: Shield, t: "PRIVATE", d: "URLs and history live on your device — never uploaded." },
              { I: Music, t: "SOURCE QUALITY", d: "Direct from Smule's CDN. Zero re-encoding on our end." },
              { I: Globe, t: "EVERYWHERE", d: "Mac, Windows, iOS, Android — one link, all devices." },
              { I: Video, t: "OFFICIAL STREAM", d: "The file is Smule's own — we never re-host content." },
              { I: Download, t: "NO SIGNUP", d: "No account. No email. No cookie banner." },
              { I: Chrome, t: "EXTENSION", d: "Grab straight from Smule with one click." },
              { I: Sparkles, t: "OPEN SOURCE", d: "The extension code is on GitHub. Audit away." },
            ].map(({ I, t, d }, i) => (
              <div
                key={t}
                className={`border-2 border-foreground bg-card p-5 shadow-[4px_4px_0_0_var(--foreground)] ${
                  i % 2 === 0 ? "-rotate-1" : "rotate-1"
                } transition hover:rotate-0`}
              >
                <div className="grid h-11 w-11 place-items-center border-2 border-foreground bg-primary text-primary-foreground">
                  <I className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg uppercase">{t}</h3>
                <p className="mt-2 text-sm text-body">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y-2 border-foreground bg-foreground text-background">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ HOW IT WORKS</span>
            <h2 className="mt-3 font-display text-4xl uppercase leading-none text-background md:text-5xl">
              THREE STEPS.<br /> THAT'S IT.
            </h2>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[
              ["01", "PASTE THE LINK", "Copy any Smule performance URL and drop it in the box."],
              ["02", "PICK A FORMAT", "MP3 for audio. MP4 for the full video experience."],
              ["03", "SAVE & ENJOY", "Download instantly. Revisit from your private history."],
            ].map(([n, t, d]) => (
              <div key={n} className="border-2 border-background bg-background p-8 text-foreground shadow-[6px_6px_0_0_var(--primary)]">
                <div className="font-display text-7xl uppercase text-primary">{n}</div>
                <h3 className="mt-4 font-display text-2xl uppercase">{t}</h3>
                <p className="mt-2 text-sm text-body">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING NOW — chart list with studio image */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ TRENDING THIS WEEK</span>
            <h2 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
              WHAT THE<br /> ROOM IS<br /> SAVING.
            </h2>
            <p className="mt-6 max-w-md text-body">
              A peek at the most-grabbed performances across Smule Downloader in the last seven days.
              Discover something new — then save it.
            </p>

            <div className="mt-10 border-2 border-foreground bg-card shadow-[8px_8px_0_0_var(--foreground)]">
              {trending.map((t, i) => (
                <div
                  key={t.rank}
                  className={`grid grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-4 ${
                    i !== trending.length - 1 ? "border-b-2 border-foreground" : ""
                  } hover:bg-secondary`}
                >
                  <div className="font-display text-2xl uppercase text-primary">{t.rank}</div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm uppercase">{t.title}</p>
                    <p className="truncate font-display text-[10px] uppercase tracking-widest text-foreground/60">
                      {t.artist} · {t.time}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 font-display text-xs uppercase tracking-wider">
                    <TrendingUp className="h-3.5 w-3.5 text-primary" /> {t.saves}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-3 -top-3 h-full w-full border-2 border-foreground bg-foreground" />
            <div className="relative overflow-hidden border-2 border-foreground">
              <img src={sectionStudio} alt="Warm-lit retro studio with mixing console and vinyl" width={1400} height={1000} loading="lazy" className="aspect-[7/5] w-full object-cover" />
            </div>
            <div className="absolute -bottom-5 left-6 flex items-center gap-2 -rotate-2 border-2 border-foreground bg-primary px-4 py-3 font-display text-xs uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)]">
              <Radio className="h-4 w-4" /> ALWAYS ON
            </div>
          </div>
        </div>
      </section>

      {/* GENRE MOSAIC */}
      <section className="border-y-2 border-foreground bg-secondary">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ EVERY GENRE</span>
            <h2 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
              IF IT'S ON<br /> SMULE, IT'S<br /> ON THE MENU.
            </h2>
            <p className="mt-6 text-body">
              Fourteen genres. Twenty-one languages. One paste box.
            </p>
          </div>
          <div className="mt-14 flex flex-wrap justify-center gap-3">
            {genres.map((g, i) => (
              <span
                key={g}
                className={`border-2 border-foreground px-4 py-2 font-display text-sm uppercase tracking-wider shadow-[3px_3px_0_0_var(--foreground)] transition hover:-translate-y-0.5 ${
                  i % 3 === 0 ? "bg-primary text-primary-foreground" : i % 3 === 1 ? "bg-background" : "bg-foreground text-background"
                }`}
              >
                {g}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY — image left, quote right */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="relative">
            <div className="absolute -right-3 -top-3 h-full w-full border-2 border-foreground bg-primary" />
            <div className="relative overflow-hidden border-2 border-foreground">
              <img src={sectionCommunity} alt="Group of friends singing together with headphones" width={1400} height={900} loading="lazy" className="aspect-[14/9] w-full object-cover" />
            </div>
            <div className="absolute -left-5 top-6 flex items-center gap-2 -rotate-3 border-2 border-foreground bg-background px-4 py-3 font-display text-xs uppercase tracking-wider shadow-[4px_4px_0_0_var(--foreground)]">
              <Users className="h-4 w-4 text-primary" /> 143K SINGERS
            </div>
          </div>
          <div>
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ THE COMMUNITY</span>
            <h2 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
              A LITTLE CORNER<br /> OF THE INTERNET<br /> BUILT FOR VOICES.
            </h2>
            <p className="mt-6 max-w-lg text-body">
              Smule Downloader started as a weekend script for one karaoke obsessive. Today it's used by
              vocal coaches archiving lessons, families keeping birthday duets, and creators
              stitching mash-ups. No feeds. No follower counts. Just your take, saved.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                { n: "2.4K+", l: "Singers" },
                { n: "12K+", l: "Songs saved" },
                { n: "49+", l: "Countries" },

              ].map((s) => (
                <div key={s.l} className="border-2 border-foreground bg-card p-4 text-center shadow-[3px_3px_0_0_var(--foreground)]">
                  <div className="font-display text-3xl uppercase">{s.n}</div>
                  <div className="mt-1 font-display text-[10px] uppercase tracking-widest text-foreground/60">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* COUNTERS */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 pb-24">
        <div className="grid grid-cols-2 gap-4 border-2 border-foreground bg-secondary p-5 shadow-[6px_6px_0_0_var(--foreground)] sm:gap-8 sm:p-8 md:grid-cols-4 md:gap-10 md:p-10 md:shadow-[8px_8px_0_0_var(--foreground)]">
          <Counter value={12000} suffix="+" label="Songs saved" />
          <Counter value={2400} suffix="+" label="Happy singers" />
          <Counter value={49} suffix="+" label="Countries" />
          <Counter value={8} label="Formats supported" />

        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-y-2 border-foreground bg-background">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ REVIEWS</span>
            <h2 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
              LOVED BY<br /> LOUD SINGERS.
            </h2>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t, i) => (
              <div
                key={t.name}
                className={`border-2 border-foreground bg-card p-6 shadow-[4px_4px_0_0_var(--foreground)] ${
                  i % 2 === 0 ? "rotate-1" : "-rotate-1"
                }`}
              >
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="mt-4 text-sm text-body">"{t.quote}"</p>
                <div className="mt-6 border-t-2 border-foreground pt-4">
                  <p className="font-display text-sm uppercase">{t.name}</p>
                  <p className="font-display text-[10px] uppercase tracking-widest text-foreground/60">
                    {t.role} · {t.city}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEVICES — image + copy */}
      <section className="border-b-2 border-foreground bg-secondary">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-6 py-24 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ EVERYWHERE YOU SING</span>
            <h2 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
              BROWSER.<br /> MOBILE.<br /> DESKTOP.
            </h2>
            <p className="mt-6 max-w-md text-body">
              Install the extension, drop it on your phone, or pin the PWA — Smule Downloader follows you.
              One link. Every device. No accounts, ever.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/browser-extension" className="inline-flex items-center gap-2 border-2 border-foreground bg-foreground px-6 py-3.5 font-display text-xs uppercase tracking-wider text-background shadow-[4px_4px_0_0_var(--primary)] transition hover:-translate-y-0.5">
                <Chrome className="h-4 w-4" /> GET EXTENSION
              </Link>
              <Link to="/mobile-app" className="inline-flex items-center gap-2 border-2 border-foreground bg-background px-6 py-3.5 font-display text-xs uppercase tracking-wider shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5">
                <Smartphone className="h-4 w-4" /> INSTALL PWA
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {["CHROME", "FIREFOX", "EDGE", "iOS", "ANDROID", "MACOS", "WINDOWS"].map((b) => (
                <span key={b} className="border-2 border-foreground bg-background px-3 py-1.5 font-display text-[10px] uppercase tracking-widest shadow-[2px_2px_0_0_var(--foreground)]">
                  {b}
                </span>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute -right-3 -top-3 h-full w-full border-2 border-foreground bg-foreground" />
            <div className="relative overflow-hidden border-2 border-foreground">
              <img src={sectionDevices} alt="Flat lay of a laptop, phone, headphones and cassettes" width={1400} height={1000} loading="lazy" className="aspect-[7/5] w-full object-cover" />
            </div>
            <div className="absolute -bottom-5 -left-5 flex items-center gap-2 rotate-3 border-2 border-foreground bg-primary px-4 py-3 font-display text-xs uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)]">
              <Headphones className="h-4 w-4" /> ONE LINK · ANY DEVICE
            </div>
          </div>
        </div>
      </section>

      {/* CHROME EXTENSION FEATURES — v1.1 highlights */}
      <section className="border-b-2 border-foreground bg-background">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 border-2 border-foreground bg-primary px-3 py-1 font-display text-[10px] uppercase tracking-widest text-primary-foreground shadow-[3px_3px_0_0_var(--foreground)]">
              <Sparkles className="h-3 w-3" /> New · Chrome extension v1.1
            </div>
            <h2 className="font-display text-4xl uppercase leading-[0.95] md:text-5xl">
              THE EXTENSION,<br />
              <span className="relative inline-block">
                <span className="relative z-10 text-primary">SUPERCHARGED.</span>
                <span aria-hidden className="absolute inset-x-0 bottom-1 z-0 h-3 bg-secondary" />
              </span>
            </h2>
            <p className="text-body mx-auto mt-6 max-w-2xl text-base md:text-lg">
              Live detection dots, bulk playlist scraping, one-click grab — the Chrome extension now does
              what the web can't. Everything runs locally in your browser. Zero tracking.
            </p>
            <span className="heading-accent mx-auto mt-8 block" />
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              { I: Radar, t: "LIVE DETECTION DOTS", d: "Green pulse the second Smule loads audio or video. No refresh, no guessing." },
              { I: ListMusic, t: "PLAYLIST BULK GRAB", d: "Open any /playlist/ URL — auto-scrolls and collects every performance with thumbnails." },
              { I: Video, t: "VIDEO CDN CAPTURE", d: "Uses chrome.webRequest to grab MP4 URLs that dynamic-load — impossible from the web." },
              { I: MousePointerClick, t: "ONE-CLICK GRAB", d: "Each playlist row has a Grab button that opens the performance and captures its media." },
              { I: Copy, t: "COPY CDN LINK", d: "Tap Copy next to any detected URL — perfect for scripts, wget, or download managers." },
              { I: Shield, t: "ZERO TRACKING", d: "No analytics, no accounts, no server calls. Manifest V3, source available." },
            ].map(({ I, t, d }) => (
              <div key={t} className="group border-2 border-foreground bg-card p-6 shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-1 hover:shadow-[6px_6px_0_0_var(--primary)]">
                <div className="mb-4 inline-grid h-11 w-11 place-items-center border-2 border-foreground bg-primary text-primary-foreground">
                  <I className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg uppercase leading-tight">{t}</h3>
                <p className="mt-2 text-sm text-foreground/70">{d}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/browser-extension"
              className="inline-flex items-center gap-2 border-2 border-foreground bg-primary px-7 py-4 font-display text-xs uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--foreground)]"
            >
              <Download className="h-4 w-4" /> GET EXTENSION v1.1
            </Link>
            <Link
              to="/browser-extension"
              className="inline-flex items-center gap-2 font-display text-xs uppercase tracking-widest text-foreground/70 underline underline-offset-4 hover:text-primary"
            >
              See all features <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* SAFETY & TRUST — how we handle files, no misleading claims */}

      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">✦ SAFETY FIRST</p>
          <h2 className="mt-4 font-display text-4xl uppercase leading-[0.95] md:text-5xl">
            NO DIRECT<br />
            <span className="relative inline-block">
              <span className="relative z-10 text-primary">DOWNLOAD LINKS.</span>
              <span aria-hidden className="absolute inset-x-0 bottom-1 z-0 h-3 bg-secondary" />
            </span>
            <br /> EVER.
          </h2>
          <p className="text-body mx-auto mt-6 max-w-2xl text-base md:text-lg">
            Smule Downloader does not host any audio or video. When you paste a link we simply
            resolve the public CDN URL that Smule already serves the file from, then
            hand it to your browser. Your file. Your device. Smule's own servers.
          </p>
          <span className="heading-accent mx-auto mt-8 block" />
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {[
            {
              I: Shield,
              t: "CDN, NOT MIRRORS",
              d: "Every file is streamed straight from Smule's public CDN. We keep zero copies.",
            },
            {
              I: Sparkles,
              t: "NO MISLEADING TRICKS",
              d: "No fake buttons, no ad redirects, no bundled installers. What you click is what you get.",
            },
            {
              I: Shield,
              t: "PRIVATE BY DEFAULT",
              d: "URLs never touch our servers. History and previews live in your browser only.",
            },
          ].map((c) => (
            <div
              key={c.t}
              className="border-2 border-foreground bg-card p-7 shadow-[6px_6px_0_0_var(--foreground)]"
            >
              <div className="grid h-12 w-12 place-items-center border-2 border-foreground bg-primary text-primary-foreground">
                <c.I className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-xl uppercase leading-tight">{c.t}</h3>
              <p className="text-body mt-3 text-sm leading-relaxed">{c.d}</p>
            </div>
          ))}
        </div>

        {/* Honest limits — what Smule Downloader is NOT */}
        <div className="mt-12 border-2 border-foreground bg-secondary p-6 shadow-[6px_6px_0_0_var(--foreground)] md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            <div className="grid h-14 w-14 shrink-0 place-items-center border-2 border-foreground bg-foreground text-primary shadow-[3px_3px_0_0_var(--primary)]">
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-2xl uppercase leading-tight md:text-3xl">
                Straight talk about what this tool is.
              </h3>
              <ul className="text-body mt-4 grid gap-2 text-sm leading-relaxed md:grid-cols-2">
                <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> Only publicly shared Smule performances can be resolved.</li>
                <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> Private, unlisted, or geo-blocked content is not supported.</li>
                <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> We are not affiliated with, endorsed by, or built by Smule Inc.</li>
                <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> Respect the original artist — use downloads for personal listening only.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FULL DOWNLOADER PREVIEW */}
      <section id="downloader" className="scroll-mt-24 border-y-2 border-foreground bg-foreground text-background">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-display text-xs uppercase tracking-widest text-primary">✦ TRY THE FULL TOOL</span>
            <h2 className="mt-3 font-display text-4xl uppercase leading-none text-background md:text-5xl">
              PREVIEW BEFORE<br /> YOU SAVE.
            </h2>
            <p className="mt-6 text-background/70">
              The full downloader: preview card, format picker, and your private local history.
            </p>
          </div>
          <div className="mt-12 rounded-none border-2 border-background bg-background p-4 text-foreground shadow-[10px_10px_0_0_var(--primary)] md:p-6">
            <Downloader />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-24">
        <div className="text-center">
          <span className="font-display text-xs uppercase tracking-widest text-primary">✦ FAQ</span>
          <h2 className="mt-3 font-display text-4xl uppercase leading-none md:text-5xl">
            QUICK<br /> ANSWERS.
          </h2>
        </div>
        <div className="mt-16 space-y-4">
          {faqs.map(([q, a], i) => {
            const isOpen = openFaq === i;
            return (
              <div key={q} className="border-2 border-foreground bg-card shadow-[4px_4px_0_0_var(--foreground)]">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-display text-base uppercase md:text-lg">{q}</span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center border-2 border-foreground bg-primary text-primary-foreground">
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>
                {isOpen && <p className="border-t-2 border-foreground p-5 text-sm text-body">{a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 pb-24">
        <div className="relative border-2 border-foreground bg-primary p-10 text-primary-foreground shadow-[10px_10px_0_0_var(--foreground)] md:p-16">
          <div className="grid gap-8 md:grid-cols-[2fr_1fr] md:items-center">
            <div>
              <h2 className="font-display text-4xl uppercase leading-none md:text-5xl">
                READY TO<br /> GRAB IT?
              </h2>
              <p className="mt-6 max-w-lg text-primary-foreground/90">
                Paste your first Smule link. Get a preview in two seconds. Save it forever.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link to="/" hash="downloader" className="inline-flex items-center justify-center gap-2 border-2 border-foreground bg-background px-7 py-4 font-display text-sm uppercase tracking-wider text-foreground shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5">
                <Play className="h-4 w-4" /> START DOWNLOADING
              </Link>
              <Link to="/help-center" className="inline-flex items-center justify-center border-2 border-primary-foreground bg-transparent px-7 py-4 font-display text-sm uppercase tracking-wider hover:bg-primary-foreground hover:text-primary">
                HOW IT WORKS
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Blog / From the blog */}
      <section className="border-y-2 border-foreground bg-secondary">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-24">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="font-display text-xs uppercase tracking-widest text-primary">✦ FROM THE BLOG</span>
              <h2 className="mt-3 font-display text-3xl uppercase leading-none md:text-5xl">
                GUIDES, TIPS<br className="hidden md:block" /> &amp; TUTORIALS
              </h2>
              <p className="mt-4 max-w-lg text-sm text-body-muted md:text-base">
                Deep dives on downloading, archiving, and getting the best out of every Smule performance — written for real singers.
              </p>
            </div>
            <Link
              to="/blog"
              className="group inline-flex w-fit items-center gap-2 border-2 border-foreground bg-background px-5 py-3 font-display text-xs uppercase tracking-wider shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--foreground)]"
            >
              <BookOpen className="h-4 w-4" />
              All articles
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((p, i) => (
              <Link
                key={p.slug}
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className={`group flex flex-col border-2 border-foreground bg-card shadow-[5px_5px_0_0_var(--foreground)] transition hover:-translate-y-1 hover:shadow-[8px_8px_0_0_var(--foreground)] ${i === 0 ? "md:col-span-2 lg:col-span-1" : ""}`}
              >
                <div className="relative overflow-hidden border-b-2 border-foreground">
                  <img
                    src={p.cover}
                    alt={p.title}
                    width={1280}
                    height={720}
                    loading="lazy"
                    className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 border-2 border-foreground bg-primary px-2 py-1 font-display text-[10px] uppercase tracking-widest text-primary-foreground shadow-[2px_2px_0_0_var(--foreground)]">
                    {p.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center gap-3 font-display text-[10px] uppercase tracking-widest text-body-muted">
                    <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{p.dateLabel}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{p.readTime}</span>
                  </div>
                  <h3 className="font-display text-lg uppercase leading-tight">{p.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-body-muted">{p.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-display text-[11px] uppercase tracking-widest text-primary">
                    Read guide <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* People also search for */}
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 pb-24">

        <div className="border-2 border-foreground bg-card p-6 shadow-[6px_6px_0_0_var(--foreground)] md:p-10">
          <div className="flex flex-col gap-3 border-b-2 border-dashed border-foreground pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="font-display text-xs uppercase tracking-widest text-primary">✦ PEOPLE ALSO SEARCH FOR</span>
              <h2 className="mt-3 font-display text-2xl uppercase leading-none md:text-4xl">
                RELATED SEARCHES
              </h2>
            </div>
            <p className="max-w-md text-sm text-body-muted">
              Popular topics singers look up when they want to save, share, or download from Smule.
            </p>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {[
              {
                title: "DOWNLOAD",
                items: [
                  { label: "Smule song downloader", to: "/" as const, hash: "downloader" },
                  { label: "Smule audio downloader MP3", to: "/audio-downloader" as const },
                  { label: "Smule video downloader MP4", to: "/video-downloader" as const },
                  { label: "Download Smule duet with audio", to: "/video-downloader" as const },
                  { label: "Save Smule performance to phone", to: "/mobile-app" as const },
                ],
              },
              {
                title: "TOOLS",
                items: [
                  { label: "Smule downloader online free", to: "/" as const, hash: "downloader" },
                  { label: "Smule downloader Chrome extension", to: "/browser-extension" as const },
                  { label: "Smule downloader for Android", to: "/mobile-app" as const },
                  { label: "Smule downloader for iPhone", to: "/mobile-app" as const },
                  { label: "Bulk download Smule profile", to: "/profile-downloader" as const },
                ],
              },
              {
                title: "HOW-TO",
                items: [
                  { label: "How to download from Smule", to: "/help-center" as const },
                  { label: "Copy Smule link to download", to: "/faq" as const },
                  { label: "Smule to MP3 converter", to: "/audio-downloader" as const },
                  { label: "Save Smule cover without app", to: "/help-center" as const },
                  { label: "Is downloading from Smule legal", to: "/faq" as const },
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <h3 className="mb-4 inline-block border-2 border-foreground bg-primary px-2.5 py-1 font-display text-xs uppercase tracking-widest text-primary-foreground">
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.items.map((it) => (
                    <li key={it.label}>
                      <Link
                        to={it.to}
                        hash={"hash" in it ? (it as { hash?: string }).hash : undefined}
                        className="group inline-flex items-start gap-2 text-sm text-body transition hover:text-primary"
                      >
                        <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                        <span className="border-b border-transparent group-hover:border-primary">{it.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="mt-8 border-t-2 border-dashed border-foreground pt-5 text-xs text-body-muted">
            Smule Downloader is an independent helper tool. We are not affiliated with, endorsed by, or sponsored by Smule Inc. All performances stream directly from Smule's own CDN.
          </p>
        </div>
      </section>
    </>
  );
}

