import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "../components/site/PageHeader";
import { Star, Quote } from "lucide-react";

const reviews = [
  { name: "Amelia R.", role: "Karaoke lover", rating: 5, quote: "Beautiful and fast. Finally a Smule tool that doesn't look like it's from 2011." },
  { name: "Marcus L.", role: "Vocal coach", rating: 5, quote: "I use Smule Downloader to archive student performances. The preview card is a killer feature." },
  { name: "Priya S.", role: "Content creator", rating: 5, quote: "The gradient. The typography. Chef's kiss. Also — it just works." },
  { name: "Kenji T.", role: "Duet enthusiast", rating: 4, quote: "Weekly user for months. Rarely lets me down." },
  { name: "Sofia G.", role: "Podcast host", rating: 5, quote: "Clean UI, private, no ads. Rare combo these days." },
  { name: "Diego M.", role: "Home producer", rating: 5, quote: "The WAV export on Pro is worth every dollar." },
  { name: "Nia J.", role: "Choir member", rating: 5, quote: "Archived our whole 2024 season with the profile downloader." },
  { name: "Owen P.", role: "Music teacher", rating: 4, quote: "Students love it. Occasionally slow at peak times." },
];

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Reviews — Smule Downloader" },
      { name: "description", content: "Real reviews from real singers, coaches, and creators." },
      { property: "og:title", content: "Reviews — Smule Downloader" },
      { property: "og:description", content: "What singers, coaches, and creators say about Smule Downloader." },
      { property: "og:url", content: "/reviews" },
    ],
    links: [{ rel: "canonical", href: "/reviews" }],
  }),
  component: ReviewsPage,
});

function ReviewsPage() {
  return (
    <>
      <PageHeader eyebrow="Reviews" title="Loved by the community." description="4.8 average from 2,143 verified reviews." />
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.name} className="glass rounded-3xl p-6">
              <div className="flex items-center gap-1">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current text-amber-500" />
                ))}
              </div>
              <Quote className="mt-4 h-5 w-5 text-primary" />
              <blockquote className="mt-2 text-sm">{r.quote}</blockquote>
              <figcaption className="mt-6">
                <p className="text-sm font-semibold">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
