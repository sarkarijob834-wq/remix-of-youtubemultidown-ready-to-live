import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "../components/site/PageHeader";
import { Mail, MessageCircle, Twitter } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Smule Downloader" },
      { name: "description", content: "Get in touch with the Smule Downloader team. We respond within one business day." },
      { property: "og:title", content: "Contact — Smule Downloader" },
      { property: "og:description", content: "Get in touch with the Smule Downloader team." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <>
      <PageHeader eyebrow="Contact" title="Say hello." description="We usually reply within one business day." />
      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-8 md:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4">
            {[
              { i: Mail, t: "Email", d: "hello@smulegrab.example" },
              { i: MessageCircle, t: "Discord", d: "Join our community" },
              { i: Twitter, t: "Twitter", d: "@smulegrab" },
            ].map(({ i: I, t, d }) => (
              <div key={t} className="glass rounded-2xl p-5">
                <I className="h-5 w-5 text-primary" />
                <p className="mt-3 text-sm font-semibold">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="glass rounded-3xl p-8"
          >
            {sent ? (
              <div className="py-8 text-center">
                <h3 className="font-display text-2xl font-bold">Thanks — we got it.</h3>
                <p className="mt-2 text-sm text-muted-foreground">We'll be in touch shortly.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</label>
                  <input required className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</label>
                  <input required type="email" className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Message</label>
                  <textarea required rows={5} className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
                </div>
                <button className="w-full rounded-full bg-gradient-brand py-3.5 text-sm font-semibold text-primary-foreground">
                  Send message
                </button>
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
