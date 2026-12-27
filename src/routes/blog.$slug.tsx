import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getPost, posts, type BlogBlock } from "../lib/blog-posts";
import { ArrowLeft, ArrowRight, Calendar, Clock, User, Info, Lightbulb, AlertTriangle, List } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Article not found — Smule Downloader Blog" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const p = loaderData.post;
    const url = `https://smule-downloader.online/blog/${params.slug}`;
    const image = `https://smule-downloader.online${p.cover}`;
    return {
      meta: [
        { title: `${p.title} — Smule Downloader` },
        { name: "description", content: p.description },
        { name: "keywords", content: p.keywords.join(", ") },
        { name: "author", content: p.author },
        { property: "article:published_time", content: p.date },
        { property: "article:section", content: p.category },
        { property: "og:title", content: p.title },
        { property: "og:description", content: p.description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: p.title },
        { name: "twitter:description", content: p.description },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: p.title,
            description: p.description,
            image,
            datePublished: p.date,
            dateModified: p.date,
            author: { "@type": "Organization", name: p.author },
            publisher: {
              "@type": "Organization",
              name: "Smule Downloader",
              logo: { "@type": "ImageObject", url: "https://smule-downloader.online/favicon.ico" },
            },
            mainEntityOfPage: { "@type": "WebPage", "@id": url },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: p.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://smule-downloader.online/" },
              { "@type": "ListItem", position: 2, name: "Blog", item: "https://smule-downloader.online/blog" },
              { "@type": "ListItem", position: 3, name: p.title, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: BlogArticle,
  notFoundComponent: NotFound,
});

function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-6 py-24 text-center">
      <h1 className="font-display text-4xl uppercase">Article not found</h1>
      <p className="mt-4 text-foreground/70">The article you're looking for doesn't exist or was moved.</p>
      <Link
        to="/blog"
        className="mt-8 inline-flex items-center gap-2 border-2 border-foreground bg-primary px-6 py-3 font-display text-xs uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to blog
      </Link>
    </section>
  );
}

function BlogArticle() {
  const { post: loaded } = Route.useLoaderData() as { post: import("../lib/blog-posts").BlogPost };
  const post = loaded;
  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const [tocOpen, setTocOpen] = useState(false);

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 font-display text-[10px] uppercase tracking-widest text-foreground/60">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to="/blog" className="hover:text-primary">Blog</Link>
        <span>/</span>
        <span className="truncate text-foreground">{post.category}</span>
      </nav>

      {/* Header */}
      <header className="mb-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="border-2 border-foreground bg-primary px-2 py-1 font-display text-[10px] uppercase tracking-widest text-primary-foreground shadow-[2px_2px_0_0_var(--foreground)]">
            {post.category}
          </span>
          <span className="border-2 border-foreground bg-secondary px-2 py-1 font-display text-[10px] uppercase tracking-widest">
            #{post.tag}
          </span>
        </div>
        <h1 className="font-display text-3xl uppercase leading-tight md:text-4xl lg:text-5xl">
          {post.title}
        </h1>
        <p className="mt-4 text-lg text-foreground/70">{post.description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4 border-y-2 border-foreground py-3 font-display text-[10px] uppercase tracking-widest text-foreground/70">
          <span className="inline-flex items-center gap-1.5"><User className="h-3 w-3" />{post.author}</span>
          <span className="inline-flex items-center gap-1.5"><Calendar className="h-3 w-3" />{post.dateLabel}</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="h-3 w-3" />{post.readTime}</span>
        </div>
      </header>

      {/* Hero */}
      <div className="mb-10 overflow-hidden border-2 border-foreground shadow-[8px_8px_0_0_var(--foreground)]">
        <img src={post.cover} alt={post.title} width={1280} height={720} className="w-full" />
      </div>

      {/* Sticky TOC toggle (mobile) */}
      <button
        onClick={() => setTocOpen((v) => !v)}
        className="mb-6 inline-flex w-full items-center justify-between gap-2 border-2 border-foreground bg-secondary px-4 py-3 font-display text-xs uppercase tracking-wider shadow-[4px_4px_0_0_var(--foreground)] lg:hidden"
        aria-expanded={tocOpen}
      >
        <span className="inline-flex items-center gap-2"><List className="h-4 w-4" /> Table of contents</span>
        <span>{tocOpen ? "−" : "+"}</span>
      </button>

      <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
        {/* Body */}
        <div className="min-w-0">
          {/* Mobile TOC (collapsible) */}
          {tocOpen && (
            <nav className="mb-8 border-2 border-foreground bg-card p-5 lg:hidden">
              <div className="mb-3 font-display text-[10px] uppercase tracking-widest text-foreground/60">On this page</div>
              <ol className="space-y-2 text-sm">
                {post.toc.map((t, i) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} onClick={() => setTocOpen(false)} className="hover:text-primary">
                      <span className="mr-2 font-display text-primary">{String(i + 1).padStart(2, "0")}</span>
                      {t.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="prose-blog">
            {post.content.map((block, i) => renderBlock(block, i))}

            {/* FAQ */}
            <div className="mt-8 space-y-3">
              {post.faqs.map((f) => (
                <details key={f.q} className="group border-2 border-foreground bg-card shadow-[3px_3px_0_0_var(--foreground)]">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 px-5 py-3.5 font-display text-sm uppercase tracking-tight">
                    {f.q}
                    <span className="text-primary transition group-open:rotate-45">+</span>
                  </summary>
                  <div className="border-t-2 border-foreground bg-background px-5 py-4 text-sm text-foreground/80">{f.a}</div>
                </details>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-12 border-2 border-foreground bg-primary p-6 text-primary-foreground shadow-[6px_6px_0_0_var(--foreground)]">
            <div className="font-display text-[10px] uppercase tracking-[0.25em] opacity-80">Try it now</div>
            <h3 className="mt-2 font-display text-xl uppercase">Ready to download a Smule song?</h3>
            <p className="mt-2 text-sm opacity-90">Paste any Smule link and get the MP3 or MP4 in seconds. Free, no sign-up.</p>
            <Link
              to="/"
              hash="downloader"
              className="mt-4 inline-flex items-center gap-2 border-2 border-foreground bg-background px-5 py-2.5 font-display text-xs uppercase tracking-wider text-foreground shadow-[4px_4px_0_0_var(--foreground)]"
            >
              Open downloader <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Sticky TOC (desktop) */}
        <aside className="hidden lg:block">
          <nav className="sticky top-24 border-2 border-foreground bg-card p-5 shadow-[4px_4px_0_0_var(--foreground)]">
            <div className="mb-3 font-display text-[10px] uppercase tracking-widest text-foreground/60">On this page</div>
            <ol className="space-y-2 text-sm">
              {post.toc.map((t, i) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} className="block leading-snug hover:text-primary">
                    <span className="mr-2 font-display text-primary">{String(i + 1).padStart(2, "0")}</span>
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      </div>

      {/* Related */}
      <section className="mt-20 border-t-2 border-foreground pt-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <div className="font-display text-[10px] uppercase tracking-[0.25em] text-primary">Keep reading</div>
            <h2 className="mt-1 font-display text-2xl uppercase">Related articles</h2>
          </div>
          <Link to="/blog" className="hidden font-display text-xs uppercase tracking-wider text-primary hover:underline sm:inline-flex">
            All articles →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {related.map((p) => (
            <Link
              key={p.slug}
              to="/blog/$slug"
              params={{ slug: p.slug }}
              className="group border-2 border-foreground bg-card shadow-[3px_3px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--foreground)]"
            >
              <img src={p.cover} alt={p.title} width={1280} height={720} loading="lazy" className="aspect-video w-full border-b-2 border-foreground object-cover" />
              <div className="p-4">
                <div className="font-display text-[9px] uppercase tracking-widest text-foreground/60">{p.category} · {p.readTime}</div>
                <h3 className="mt-2 font-display text-sm uppercase leading-tight">{p.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}

// ---------- Block renderer ----------
function renderBlock(block: BlogBlock, i: number) {
  switch (block.type) {
    case "p":
      return <p key={i} className="mb-5 text-base leading-relaxed text-foreground/85">{block.text}</p>;
    case "h2":
      return (
        <h2 key={i} id={block.id} className="mt-12 mb-4 scroll-mt-24 border-l-4 border-primary pl-3 font-display text-2xl uppercase leading-tight md:text-3xl">
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3 key={i} id={block.id} className="mt-8 mb-3 scroll-mt-24 font-display text-lg uppercase md:text-xl">
          {block.text}
        </h3>
      );
    case "ul":
      return (
        <ul key={i} className="mb-6 space-y-2 pl-5">
          {block.items.map((it, j) => (
            <li key={j} className="relative pl-2 text-base leading-relaxed text-foreground/85 before:absolute before:-left-3 before:top-2 before:h-1.5 before:w-1.5 before:bg-primary">
              {it}
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={i} className="mb-6 list-none space-y-3 pl-0">
          {block.items.map((it, j) => (
            <li key={j} className="flex gap-3 text-base leading-relaxed text-foreground/85">
              <span className="grid h-6 w-6 shrink-0 place-items-center border-2 border-foreground bg-primary font-display text-xs font-bold text-primary-foreground">
                {j + 1}
              </span>
              <span>{it}</span>
            </li>
          ))}
        </ol>
      );
    case "quote":
      return (
        <blockquote key={i} className="my-6 border-l-4 border-primary bg-secondary p-5 shadow-[4px_4px_0_0_var(--foreground)]">
          <p className="italic text-foreground/90">"{block.text}"</p>
          {block.cite && <cite className="mt-3 block font-display text-[10px] uppercase tracking-widest text-foreground/60 not-italic">{block.cite}</cite>}
        </blockquote>
      );
    case "callout": {
      const Icon = block.variant === "tip" ? Lightbulb : block.variant === "warn" ? AlertTriangle : Info;
      const bg = block.variant === "warn" ? "bg-destructive/10" : block.variant === "tip" ? "bg-primary/10" : "bg-secondary";
      return (
        <div key={i} className={`my-6 flex gap-4 border-2 border-foreground p-5 shadow-[4px_4px_0_0_var(--foreground)] ${bg}`}>
          <Icon className="h-6 w-6 shrink-0 text-primary" />
          <div>
            <div className="mb-1 font-display text-xs uppercase tracking-widest">{block.title}</div>
            <p className="text-sm text-foreground/85">{block.text}</p>
          </div>
        </div>
      );
    }
    case "table":
      return (
        <div key={i} className="my-6 overflow-x-auto border-2 border-foreground shadow-[4px_4px_0_0_var(--foreground)]">
          <table className="w-full min-w-[420px] border-collapse text-sm">
            <thead>
              <tr className="bg-foreground text-background">
                {block.head.map((h, j) => (
                  <th key={j} className="px-4 py-2.5 text-left font-display text-[11px] uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-t-2 border-foreground bg-card even:bg-background">
                  {row.map((c, j) => (
                    <td key={j} className="px-4 py-2.5 align-top text-foreground/85">{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
