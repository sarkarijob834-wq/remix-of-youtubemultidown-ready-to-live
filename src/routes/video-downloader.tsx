import { createFileRoute } from "@tanstack/react-router";
import { Video, Check } from "lucide-react";
import { Downloader } from "../components/site/Downloader";
import { PageHeader } from "../components/site/PageHeader";

export const Route = createFileRoute("/video-downloader")({
  head: () => ({
    meta: [
      { title: "Smule Video Downloader — Direct CDN link | Smule Downloader" },
      { name: "description", content: "Resolve the direct video CDN link Smule already serves for any public performance. We don't re-host or re-encode the file." },
      { property: "og:title", content: "Smule Video Downloader — Smule Downloader" },
      { property: "og:description", content: "Direct video CDN links from Smule's own servers." },
      { property: "og:url", content: "/video-downloader" },
    ],
    links: [{ rel: "canonical", href: "/video-downloader" }],
  }),
  component: VideoPage,
});

function VideoPage() {
  return (
    <>
      <PageHeader
        eyebrow="Video downloader"
        title="Video, straight from Smule."
        description="We give you the direct video CDN link Smule already serves — no re-hosting, no conversion. Resolution and quality match the source exactly."
      />
      <section className="mx-auto max-w-5xl px-6 py-16">
        <Downloader />
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {[
            ["Source resolution", "Whatever Smule delivers for that performance — untouched."],
            ["Synced audio", "The original stream — video and audio stay in sync."],
            ["Official CDN", "The link points at Smule's servers, not ours."],
          ].map(([t, d]) => (
            <div key={t} className="glass rounded-3xl p-6">
              <Video className="h-6 w-6 text-primary" />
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
