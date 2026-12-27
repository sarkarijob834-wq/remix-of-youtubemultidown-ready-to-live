import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "../components/site/PageHeader";
import { posts } from "../lib/blog-posts";
import { ArrowRight, Clock, Calendar, Tag } from "lucide-react";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Smule Downloader Blog — Guides, Tips & Tutorials" },
      { name: "description", content: "In-depth guides on downloading Smule songs, videos, playlists and profiles. Practical tips for singers who care about quality." },
      { property: "og:title", content: "Smule Downloader Blog — Guides & Tutorials" },
      { property: "og:description", content: "In-depth guides on downloading Smule content, plus pro tips for better karaoke recordings." },
      { property: "og:url", content: "https://smule-downloader.online/blog" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://smule-downloader.online/blog" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Smule Downloader Blog",
          url: "https://smule-downloader.online/blog",
          description: "Guides, tutorials and tips for downloading Smule content and improving karaoke recordings.",
          blogPost: posts.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            datePublished: p.date,
            url: `https://smule-downloader.online/blog/${p.slug}`,
          })),
        }),
      },
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const [featured, ...rest] = posts;
  return (
    <>
      <PageHeader
        eyebrow="✦ THE BLOG"
        title="Guides, tips & tutorials for Smule singers"
        description="In-depth walkthroughs on downloading, archiving and improving — written for real Smule users who want to keep their favourite performances forever."
      />

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        {/* Featured post */}
        <Link
          to="/blog/$slug"
          params={{ slug: featured.slug }}
          className="group mb-10 grid gap-0 border-2 border-foreground bg-card shadow-[8px_8px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[10px_10px_0_0_var(--foreground)] md:grid-cols-2"
        >
          <div className="relative overflow-hidden border-b-2 border-foreground md:border-b-0 md:border-r-2">
            <img
              src={featured.cover}
              alt={featured.title}
              width={1280}
              height={720}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute left-3 top-3 border-2 border-foreground bg-primary px-2 py-1 font-display text-[10px] uppercase tracking-widest text-primary-foreground shadow-[3px_3px_0_0_var(--foreground)]">
              ★ Featured
            </span>
          </div>
          <div className="flex flex-col justify-between p-6 md:p-8">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2 font-display text-[10px] uppercase tracking-widest text-foreground/60">
                <span className="border-2 border-foreground bg-secondary px-2 py-0.5">{featured.category}</span>
                <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{featured.dateLabel}</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{featured.readTime}</span>
              </div>
              <h2 className="font-display text-2xl uppercase leading-tight md:text-3xl">
                {featured.title}
              </h2>
              <p className="mt-3 text-sm text-foreground/70 md:text-base">{featured.excerpt}</p>
            </div>
            <div className="mt-6 inline-flex items-center gap-2 font-display text-xs uppercase tracking-wider text-primary">
              Read the guide <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Link>

        {/* Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <Link
              key={p.slug}
              to="/blog/$slug"
              params={{ slug: p.slug }}
              className="group flex flex-col border-2 border-foreground bg-card shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--foreground)]"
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
                <span className="absolute left-3 top-3 border-2 border-foreground bg-background px-2 py-0.5 font-display text-[9px] uppercase tracking-widest shadow-[2px_2px_0_0_var(--foreground)]">
                  <Tag className="mr-1 inline h-2.5 w-2.5" />{p.tag}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center gap-3 font-display text-[9px] uppercase tracking-widest text-foreground/60">
                  <span>{p.dateLabel}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1"><Clock className="h-2.5 w-2.5" />{p.readTime}</span>
                </div>
                <h3 className="font-display text-lg uppercase leading-tight">{p.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-foreground/70">{p.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 font-display text-[11px] uppercase tracking-widest text-primary">
                  Read more <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 border-2 border-foreground bg-secondary p-8 text-center shadow-[6px_6px_0_0_var(--foreground)]">
          <div className="font-display text-[10px] uppercase tracking-[0.25em] text-primary">Ready to try it?</div>
          <h2 className="mt-2 font-display text-2xl uppercase md:text-3xl">
            Every guide starts with the same tool
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-foreground/70">
            Free forever, no sign-up, works on desktop and mobile. Paste a Smule URL and get your file in seconds.
          </p>
          <Link
            to="/"
            hash="downloader"
            className="mt-6 inline-flex items-center gap-2 border-2 border-foreground bg-primary px-6 py-3 font-display text-xs uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5"
          >
            Open the downloader <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
