import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Download, ExternalLink, ShieldCheck, Music, Video, Zap } from "lucide-react";
import { LogoMark } from "../components/site/LogoMark";

export const Route = createFileRoute("/go")({
  head: () => ({
    meta: [
      { title: "Preparing your download… — Smule Downloader" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Preparing your Smule download from the CDN." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    to: typeof search.to === "string" ? search.to : "",
    title: typeof search.title === "string" ? search.title : "",
    kind: search.kind === "video" ? "video" : "audio",
  }),
  component: GoPage,
});

const START = 5;

function GoPage() {
  const { to, title, kind } = Route.useSearch();
  const [count, setCount] = useState(START);
  const [redirected, setRedirected] = useState(false);

  const safe = /^https?:\/\//i.test(to) ? to : "";
  const forceUrl = safe
    ? `/api/public/download?to=${encodeURIComponent(safe)}&title=${encodeURIComponent(title)}&kind=${kind}`
    : "";

  useEffect(() => {
    if (!safe) return;
    if (count <= 0) {
      setRedirected(true);
      window.location.replace(forceUrl);
      return;
    }
    const id = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [count, safe, forceUrl]);

  if (!safe) {
    return (
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-xl items-center px-4 py-10 sm:px-6">
        <div className="w-full border-2 border-foreground bg-card p-6 shadow-[8px_8px_0_0_var(--foreground)]">
          <p className="font-display text-sm uppercase tracking-wider">No download link provided.</p>
          <p className="mt-2 text-sm text-foreground/70">Head back and paste a Smule URL.</p>
        </div>
      </section>
    );
  }

  const elapsed = START - count;
  const pct = (elapsed / START) * 100;
  const circumference = 2 * Math.PI * 68;
  const dash = (pct / 100) * circumference;

  return (
    <section className="relative mx-auto w-full max-w-sm px-3 py-3 sm:max-w-md sm:py-6">
      {/* Ambient dotted grid on cream */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-40"
        style={{
          backgroundImage: "radial-gradient(var(--foreground) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Top brand strip */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <LogoMark size={20} tone="dark" />
          <span className="truncate font-display text-[10px] uppercase tracking-[0.25em]">
            Smule · Downloader
          </span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 border-2 border-foreground bg-primary px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-widest text-primary-foreground">
          <span className="h-1 w-1 animate-pulse rounded-full bg-primary-foreground" />
          Live
        </span>
      </div>

      {/* Main cream card with orange accent shadow */}
      <div className="relative animate-scale-in border-2 border-foreground bg-card shadow-[6px_6px_0_0_var(--primary)]">
        {/* Header banner — orange stripe */}
        <div className="relative overflow-hidden border-b-2 border-foreground bg-primary px-3 py-1.5 text-primary-foreground">
          <div
            aria-hidden
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, transparent 0 10px, var(--primary-foreground) 10px 12px)",
            }}
          />
          <div className="relative flex items-center justify-between gap-2">
            <p className="font-display text-[10px] uppercase tracking-[0.25em]">
              {redirected ? "Opening now" : "Fetching from CDN"}
            </p>
            <Zap className="h-3 w-3" />
          </div>
        </div>

        {/* Vinyl / disc — the hero (compact) */}
        <div className="relative grid place-items-center px-3 pt-4 pb-3">
          <div className="relative h-32 w-32">
            <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full -rotate-90">
              <circle cx="80" cy="80" r="74" fill="var(--card)" stroke="var(--foreground)" strokeWidth="3" />
              <circle
                cx="80"
                cy="80"
                r="68"
                fill="none"
                stroke="var(--foreground)"
                strokeWidth="1"
                strokeDasharray="2 4"
                opacity="0.3"
              />
              <circle
                cx="80"
                cy="80"
                r="68"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference - dash}
                className="transition-[stroke-dashoffset] duration-1000 ease-linear"
              />
            </svg>

            <div className="absolute inset-4 grid place-items-center rounded-full border-2 border-foreground bg-primary text-primary-foreground">
              <div className="flex flex-col items-center">
                <span className="font-display text-4xl font-black leading-none tabular-nums">
                  {redirected ? "0" : count}
                </span>
                <span className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.2em] opacity-80">
                  {count === 1 ? "sec" : "secs"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Track meta — sticker style */}
        <div className="mx-3 mb-3 border-2 border-foreground bg-secondary p-2 shadow-[2px_2px_0_0_var(--foreground)]">
          <div className="mb-1 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 border-2 border-foreground bg-card px-1 py-0.5 font-mono text-[8px] font-bold uppercase tracking-widest">
              {kind === "video" ? <Video className="h-2.5 w-2.5" /> : <Music className="h-2.5 w-2.5" />}
              {kind === "video" ? "MP4" : "M4A"}
            </span>
          </div>
          <p className="line-clamp-2 break-words font-display text-xs uppercase leading-tight">
            {title || "Your download"}
          </p>
        </div>

        {/* CTA */}
        <div className="px-3 pb-3">
          <a
            href={forceUrl}
            className="group flex w-full items-center justify-between gap-2 border-2 border-foreground bg-foreground px-3 py-2.5 text-background shadow-[3px_3px_0_0_var(--primary)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--primary)] active:translate-y-0 active:shadow-[1px_1px_0_0_var(--primary)]"
          >
            <span className="inline-flex items-center gap-2 font-display text-[11px] uppercase tracking-[0.15em]">
              <Download className="h-3.5 w-3.5" />
              Skip · Download now
            </span>
            <span className="font-mono text-base leading-none transition-transform group-hover:translate-x-1">
              →
            </span>
          </a>

          <a
            href={safe}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-foreground/60 underline-offset-4 hover:text-primary hover:underline"
          >
            <ExternalLink className="h-3 w-3" />
            Open source on Smule
          </a>
        </div>

        {/* Footer stub — dashed */}
        <div className="flex items-center justify-center gap-2 border-t-2 border-dashed border-foreground/40 bg-secondary/40 px-3 py-1.5">
          <ShieldCheck className="h-3 w-3 shrink-0 text-primary" />
          <p className="font-mono text-[8px] uppercase leading-relaxed tracking-[0.2em] text-foreground/70">
            Direct stream · Never re-hosted
          </p>
        </div>
      </div>
    </section>
  );
}
