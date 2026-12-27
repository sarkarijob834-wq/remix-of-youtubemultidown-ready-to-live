import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "../components/site/PageHeader";

const faqs: [string, string][] = [
  ["Is Smule Downloader free?", "Yes — the free tier is unlimited for previews and standard MP3/MP4 downloads."],
  ["Do I need an account?", "No account required."],
  ["Which formats are supported?", "MP3, MP4, M4A, WAV. Free covers MP3 and MP4."],
  ["Does this work on mobile?", "Yes — it's a full PWA and installs on iOS/Android."],
  ["Can I bulk download?", "Yes, via the browser extension or Pro plan."],
  ["Do you keep my data?", "No. Links are never logged; history stays in your browser."],
  ["Is Smule Downloader affiliated with Smule?", "No. Smule Downloader is an independent tool."],
  ["What quality is the audio?", "Exactly what Smule serves. We resolve the direct audio CDN link from Smule and pass it to you — no re-encoding, no quality changes."],
  ["What quality is the video?", "Whatever resolution Smule delivers for that performance. We don't transcode; the file you get is the file Smule streams."],
  ["Do you host the files?", "No. We never re-host Smule content. Smule Downloader only resolves the direct CDN URL that Smule's own servers already serve — for site safety and to respect Smule's infrastructure."],
  ["Do you strip watermarks?", "There are no watermarks in Smule's source stream and we don't touch the file, so nothing is added or removed."],
  ["Can I preview before saving?", "Yes — every download surfaces a preview card first."],
  ["How do I install the extension?", "See /browser-extension for install steps."],
  ["Can I export history?", "Pro users can export history as JSON or CSV."],
  ["Is there rate limiting?", "Free is generous. Abuse triggers a soft cooldown."],
  ["Does it work with private profiles?", "No — only public Smule content."],
  ["Can I download livestreams?", "Not currently. On the roadmap."],
  ["What if a download fails?", "Retry usually fixes it. Contact us if it persists."],
  ["Is there a refund policy?", "Yes — 14-day no-questions-asked refund on Pro."],
  ["Do you support duets?", "Yes — both parts are preserved."],
  ["What about collaborations?", "Multi-part performances are supported."],
  ["Do you have a Discord?", "Yes — see the contact page."],
  ["Is there an API?", "Not publicly, but on the roadmap for Pro."],
  ["Can I white-label Smule Downloader?", "Reach out — enterprise plans available."],
  ["What browsers are supported?", "Chrome, Edge, Firefox, Safari — recent versions."],
  ["Is there a Mac app?", "Install the PWA — it behaves like a native app."],
  ["What about Windows?", "Same — PWA install works everywhere."],
  ["Does dark mode auto-switch?", "It syncs with your OS preference by default."],
  ["Do you use cookies?", "Only for your theme preference — no tracking cookies."],
  ["Can I delete my history?", "Anytime — one click clears everything locally."],
  ["Where can I request features?", "The contact form or Discord — we read everything."],
];

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — Smule Downloader" },
      { name: "description", content: "30+ answers to the most common Smule Downloader questions." },
      { property: "og:title", content: "FAQ — Smule Downloader" },
      { property: "og:description", content: "30+ answers about Smule Downloader." },
      { property: "og:url", content: "/faq" },
    ],
    links: [{ rel: "canonical", href: "/faq" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map(([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }),
      },
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <>
      <PageHeader eyebrow="FAQ" title="Everything you might ask." />
      <section className="mx-auto max-w-3xl px-6 pb-24">
        <div className="divide-y divide-border rounded-3xl border border-border bg-card">
          {faqs.map(([q, a], i) => (
            <button key={q} onClick={() => setOpen(open === i ? null : i)} className="w-full px-6 py-5 text-left">
              <div className="flex items-center justify-between gap-4">
                <span className="font-medium">{q}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 transition ${open === i ? "rotate-180" : ""}`} />
              </div>
              {open === i && <p className="mt-3 text-sm text-muted-foreground">{a}</p>}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
