import { createFileRoute } from "@tanstack/react-router";
import { Music, Check } from "lucide-react";
import { Downloader } from "../components/site/Downloader";
import { PageHeader } from "../components/site/PageHeader";

export const Route = createFileRoute("/audio-downloader")({
  head: () => ({
    meta: [
      { title: "Smule Audio Downloader — Direct CDN link | Smule Downloader" },
      { name: "description", content: "Get the direct audio CDN link that Smule already serves for any public performance. We don't host, transcode, or re-encode." },
      { property: "og:title", content: "Smule Audio Downloader — Smule Downloader" },
      { property: "og:description", content: "Direct audio CDN links from Smule's own servers — no re-hosting, no re-encoding." },
      { property: "og:url", content: "/audio-downloader" },
    ],
    links: [{ rel: "canonical", href: "/audio-downloader" }],
  }),
  component: AudioPage,
});

function AudioPage() {
  return (
    <>
      <PageHeader
        eyebrow="Audio downloader"
        title="Audio, straight from Smule."
        description="We resolve the direct audio CDN link Smule already serves to your browser — nothing is re-hosted, converted, or altered. Quality is exactly what Smule delivers."
      />
      <section className="mx-auto max-w-5xl px-6 py-16">
        <Downloader />
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {[
            ["Source quality", "Whatever Smule serves — we don't transcode a single byte."],
            ["Official CDN", "Files stream from Smule's own servers, not ours."],
            ["No watermark", "We add nothing to the file. It's the original stream."],
          ].map(([t, d]) => (
            <div key={t} className="glass rounded-3xl p-6">
              <Music className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-display text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Check className="h-3 w-3 text-primary" /> Included on Free
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
