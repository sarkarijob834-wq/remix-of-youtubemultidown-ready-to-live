import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "../components/site/PageHeader";
import { Heart, Sparkles, Users } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Smule Downloader" },
      { name: "description", content: "Smule Downloader is a small team building the most beautiful Smule downloader on the web." },
      { property: "og:title", content: "About — Smule Downloader" },
      { property: "og:description", content: "The team behind Smule Downloader and why we built it." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Built by people who sing."
        description="Smule Downloader started as a weekend project for a duet partner who wanted to keep her covers. It grew from there."
      />
      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { i: Heart, t: "Made with love", d: "Every pixel is considered, every interaction weighed." },
            { i: Sparkles, t: "Design-first", d: "We believe utilities can be beautiful too." },
            { i: Users, t: "Community-led", d: "Feature ideas come from Discord and email." },
          ].map(({ i: I, t, d }) => (
            <div key={t} className="glass rounded-3xl p-6">
              <I className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-display text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <div className="prose mt-16 max-w-none">
          <h2 className="font-display text-3xl font-bold">Our story</h2>
          <p className="mt-4 text-muted-foreground">
            We started Smule Downloader because the existing tools were ugly and full of ads. The
            karaoke community deserves better. We're a distributed team of three, split
            between Lisbon, Tokyo, and Toronto, and we ship weekly.
          </p>
          <p className="mt-4 text-muted-foreground">
            Smule Downloader is independent and self-funded. If Pro suits you, that's how we keep
            the lights on — and how we say thanks to the community.
          </p>
        </div>
      </section>
    </>
  );
}
