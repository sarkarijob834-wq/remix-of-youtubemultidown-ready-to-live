import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "../components/site/PageHeader";
import { BookOpen, ArrowRight } from "lucide-react";

const categories = [
  { title: "Getting started", articles: ["Install Smule Downloader", "Save your first performance", "Choosing a format"] },
  { title: "Audio & video", articles: ["MP3 quality settings", "Downloading MP4 duets", "Fixing sync issues"] },
  { title: "Account & billing", articles: ["Upgrading to Pro", "Refund policy", "Managing invoices"] },
  { title: "Troubleshooting", articles: ["Link not recognized", "Slow downloads", "Extension errors"] },
];

export const Route = createFileRoute("/help-center")({
  head: () => ({
    meta: [
      { title: "Help Center — Smule Downloader" },
      { name: "description", content: "Guides, tutorials, and troubleshooting for Smule Downloader." },
      { property: "og:title", content: "Help Center — Smule Downloader" },
      { property: "og:description", content: "Guides and support for Smule Downloader." },
      { property: "og:url", content: "/help-center" },
    ],
    links: [{ rel: "canonical", href: "/help-center" }],
  }),
  component: HelpPage,
});

function HelpPage() {
  return (
    <>
      <PageHeader eyebrow="Help center" title="Learn, fix, and go deeper." description="Guides written by the Smule Downloader team." />
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {categories.map((c) => (
            <div key={c.title} className="glass rounded-3xl p-6">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-brand text-primary-foreground">
                  <BookOpen className="h-4 w-4" />
                </div>
                <h3 className="font-display text-xl font-semibold">{c.title}</h3>
              </div>
              <ul className="mt-6 space-y-2">
                {c.articles.map((a) => (
                  <li key={a}>
                    <Link to="/help-center" className="group flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-accent">
                      {a}
                      <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
