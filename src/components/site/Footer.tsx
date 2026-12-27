import { Link } from "@tanstack/react-router";
import { Twitter, Github, Youtube, Instagram } from "lucide-react";
import { LogoMark } from "./LogoMark";


type FooterLink = { to: string; label: string; hash?: string };
const cols: { title: string; links: FooterLink[] }[] = [
  {
    title: "PRODUCT",
    links: [
      { to: "/", label: "Downloader", hash: "downloader" },
      { to: "/audio-downloader", label: "Audio" },
      { to: "/video-downloader", label: "Video" },
      { to: "/profile-downloader", label: "Profile" },
      { to: "/browser-extension", label: "Extension" },
      { to: "/mobile-app", label: "Mobile app" },
    ],
  },
  {
    title: "COMPANY",
    links: [
      { to: "/about", label: "About" },
      
      { to: "/reviews", label: "Reviews" },
      { to: "/changelog", label: "Changelog" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "SUPPORT",
    links: [
      { to: "/help-center", label: "Help center" },
      { to: "/faq", label: "FAQ" },
      { to: "/contact", label: "Contact us" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t-2 border-foreground bg-foreground text-background">
      {/* marquee */}
      <div className="overflow-hidden border-b-2 border-background/20 py-4">
        <div className="flex whitespace-nowrap font-display text-2xl uppercase [animation:scroll_40s_linear_infinite] md:text-4xl">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="mx-6 flex items-center gap-6">
              SMULE·DOWNLOADER <span className="text-primary">✦</span>
              PASTE <span className="text-primary">✦</span>
              PICK <span className="text-primary">✦</span>
              SAVE <span className="text-primary">✦</span>
              REPEAT <span className="text-primary">✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-6 py-16">
        <div className="grid gap-12 md:grid-cols-5">
          <div className="min-w-0 md:col-span-2">
            <Link to="/" className="flex min-w-0 items-center gap-3">
              <span className="shrink-0">
                <LogoMark size={52} tone="light" />
              </span>
              <span className="min-w-0 truncate font-display text-xl uppercase sm:text-2xl md:text-3xl">
                SMULE<span className="text-primary">·</span>DOWNLOADER
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm text-background/70">
              The fastest way to save your Smule performances. Paste a link. Pick a format. Done.
            </p>
            <div className="mt-6 flex gap-3">
              {[Twitter, Instagram, Youtube, Github].map((I, i) => (
                <a
                  key={i}
                  href="#"
                  className="grid h-11 w-11 place-items-center border-2 border-background bg-transparent transition hover:bg-primary hover:text-primary-foreground"
                  aria-label="Social link"
                >
                  <I className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="font-display text-sm uppercase tracking-wider text-primary">{c.title}</h4>
              <ul className="mt-4 space-y-3 text-sm">
                {c.links.map((l) => (
                  <li key={l.to + (l.hash ?? "")}>
                    <Link to={l.to} hash={l.hash} className="text-background/80 transition hover:text-primary">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t-2 border-background/20 pt-8 text-xs text-background/60">
          <p className="text-center md:text-left">
            Independent tool. Not affiliated with, endorsed by, or sponsored by Smule Inc.
            "Smule" is a trademark of Smule Inc. — used here only to describe compatibility.
            Please respect artists' rights and only download recordings you have permission to save.
          </p>
          <div className="flex flex-col items-center justify-between gap-2 md:flex-row">
            <p>© {new Date().getFullYear()} SMULE·DOWNLOADER</p>
            <p>MADE FOR THE KARAOKE COMMUNITY</p>
          </div>
        </div>

      </div>
      <style>{`@keyframes scroll { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>
    </footer>
  );
}
