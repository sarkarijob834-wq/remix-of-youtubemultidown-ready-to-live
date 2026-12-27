import { createFileRoute } from "@tanstack/react-router";
import { User, Archive, Wrench } from "lucide-react";
import { Downloader } from "../components/site/Downloader";
import { PageHeader } from "../components/site/PageHeader";

export const Route = createFileRoute("/profile-downloader")({
  head: () => ({
    meta: [
      { title: "Smule Profile Downloader — Coming soon | Smule Downloader" },
      { name: "description", content: "Bulk profile archiving is under active development. Preview the flow now — full release coming soon." },
      { property: "og:title", content: "Smule Profile Downloader — Smule Downloader" },
      { property: "og:description", content: "Bulk profile archiving is under active development." },
      { property: "og:url", content: "/profile-downloader" },
    ],
    links: [{ rel: "canonical", href: "/profile-downloader" }],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <>
      <PageHeader
        eyebrow="Profile downloader · Beta"
        title="Profile grab is still being built."
        description="Bulk profile archiving is under active development and not fully working yet. You're looking at a preview of the flow — single-track downloads work today on the Audio and Video pages."
      />
      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="mb-8 flex items-start gap-3 border-2 border-foreground bg-primary/15 p-5 shadow-[6px_6px_0_0_var(--foreground)]">
          <Wrench className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="text-sm">
            <p className="font-display text-base uppercase tracking-wider text-foreground">
              Under construction — not complete yet
            </p>
            <p className="mt-1 text-foreground/80">
              Profile Grab is still in development. The form below is a preview only and won't return real results. For working single-track downloads, use the{" "}
              <a href="/audio-downloader" className="font-bold text-primary underline underline-offset-4">Audio</a> or{" "}
              <a href="/video-downloader" className="font-bold text-primary underline underline-offset-4">Video</a> downloader.
            </p>
          </div>
        </div>
        <div className="pointer-events-none opacity-60">
          <Downloader />
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {[
            { i: User, t: "Public profiles", d: "Paste a smule.com/{user} URL to queue every visible track (coming soon)." },
            { i: Archive, t: "Zipped export", d: "One ZIP with folders per year, straight from Smule's CDN (coming soon)." },
          ].map(({ i: I, t, d }) => (
            <div key={t} className="glass rounded-3xl p-6">
              <I className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-display text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
