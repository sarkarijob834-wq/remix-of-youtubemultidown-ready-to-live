import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "../components/site/PageHeader";
import { Apple, Smartphone } from "lucide-react";

export const Route = createFileRoute("/mobile-app")({
  head: () => ({
    meta: [
      { title: "Mobile App — Smule Downloader" },
      { name: "description", content: "Install Smule Downloader on your phone in seconds. iOS, Android, all via PWA." },
      { property: "og:title", content: "Mobile App — Smule Downloader" },
      { property: "og:description", content: "Smule Downloader as a PWA on iOS and Android." },
      { property: "og:url", content: "/mobile-app" },
    ],
    links: [{ rel: "canonical", href: "/mobile-app" }],
  }),
  component: MobilePage,
});

function MobilePage() {
  return (
    <>
      <PageHeader eyebrow="Mobile app" title="Smule Downloader on your home screen." description="A native-feeling experience powered by modern web tech. No app store needed." />
      <section className="mx-auto max-w-4xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass rounded-3xl p-8">
            <Apple className="h-8 w-8 text-primary" />
            <h3 className="mt-4 font-display text-2xl font-bold">iPhone / iPad</h3>
            <ol className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li>1. Open smulegrab.example in Safari</li>
              <li>2. Tap the share button</li>
              <li>3. Tap "Add to Home Screen"</li>
            </ol>
          </div>
          <div className="glass rounded-3xl p-8">
            <Smartphone className="h-8 w-8 text-primary" />
            <h3 className="mt-4 font-display text-2xl font-bold">Android</h3>
            <ol className="mt-6 space-y-2 text-sm text-muted-foreground">
              <li>1. Open smulegrab.example in Chrome</li>
              <li>2. Tap the menu (⋮)</li>
              <li>3. Tap "Install app"</li>
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
