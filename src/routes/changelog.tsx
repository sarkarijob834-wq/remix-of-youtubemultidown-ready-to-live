import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "../components/site/PageHeader";

const releases = [
  { v: "2.4.0", d: "Dec 2025", notes: ["Dark mode across the entire app", "Format picker in the download preview", "Faster preview fetches"] },
  { v: "2.3.0", d: "Nov 2025", notes: ["PWA installable on iOS & Android", "Private local history", "Redesigned pricing page"] },
  { v: "2.2.0", d: "Oct 2025", notes: ["1080p MP4 support", "Editorial homepage refresh", "New browser extension shell"] },
  { v: "2.1.0", d: "Sep 2025", notes: ["Profile bulk download beta", "Discord community launched"] },
];

export const Route = createFileRoute("/changelog")({
  head: () => ({
    meta: [
      { title: "Changelog — Smule Downloader" },
      { name: "description", content: "Everything we've shipped, in reverse chronological order." },
      { property: "og:title", content: "Changelog — Smule Downloader" },
      { property: "og:description", content: "Product updates from the Smule Downloader team." },
      { property: "og:url", content: "/changelog" },
    ],
    links: [{ rel: "canonical", href: "/changelog" }],
  }),
  component: ChangelogPage,
});

function ChangelogPage() {
  return (
    <>
      <PageHeader eyebrow="Changelog" title="What's new." />
      <section className="mx-auto max-w-3xl px-6 pb-24">
        <div className="space-y-10">
          {releases.map((r) => (
            <article key={r.v} className="glass rounded-3xl p-8">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-2xl font-bold text-gradient-brand">v{r.v}</h2>
                <span className="text-sm text-muted-foreground">{r.d}</span>
              </div>
              <ul className="mt-6 space-y-2 text-sm">
                {r.notes.map((n) => (
                  <li key={n} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-gradient-brand" /> {n}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
