import { Link } from "@tanstack/react-router";
import { Menu, Shuffle, X, ArrowRight, Download, Music, Video, UserRound, LifeBuoy, BookOpen, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { LogoMark } from "./LogoMark";

const nav: { to: string; label: string; hash?: string; Icon: LucideIcon }[] = [
  { to: "/", label: "DOWNLOADER", hash: "downloader", Icon: Download },
  { to: "/audio-downloader", label: "AUDIO", Icon: Music },
  { to: "/video-downloader", label: "VIDEO", Icon: Video },
  { to: "/profile-downloader", label: "PROFILE", Icon: UserRound },
  { to: "/blog", label: "BLOG", Icon: BookOpen },
  { to: "/help-center", label: "HELP", Icon: LifeBuoy },
];


export function Header() {
  const [open, setOpen] = useState(false);

  // Lock body scroll while overlay menu is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-foreground bg-background">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <LogoMark />
            <span className="truncate font-display text-sm uppercase tracking-tight sm:text-base md:text-lg lg:text-xl">
              SMULE<span className="text-primary">·</span>DOWNLOADER
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-2">
            {nav.map((n) => (
              <Link
                key={n.label}
                to={n.to}
                hash={n.hash}
                className="group relative overflow-hidden border-2 border-transparent px-3.5 py-2 font-display text-[11px] uppercase tracking-[0.16em] text-foreground transition-all duration-200 hover:border-foreground hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_var(--foreground)]"
                activeProps={{ className: "border-foreground bg-primary text-primary-foreground shadow-[3px_3px_0_0_var(--foreground)]" }}
              >
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <n.Icon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-12 group-hover:text-primary" />
                  {n.label}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-0 h-full w-[3px] origin-top scale-y-0 bg-primary transition-transform duration-300 ease-out delay-75 group-hover:scale-y-100"
                />
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              to="/"
              hash="downloader"
              className="hidden items-center gap-2 border-2 border-foreground bg-primary px-4 py-2 font-display text-xs uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--foreground)] sm:px-5 sm:py-2.5 md:inline-flex"
            >
              <Shuffle className="h-4 w-4" /> Try free
            </Link>
            <button
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid h-10 w-10 place-items-center border-2 border-foreground bg-background shadow-[3px_3px_0_0_var(--foreground)] lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-background lg:hidden">
          <div className="flex items-center justify-between border-b-2 border-foreground px-4 py-3 sm:px-6">
            <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5">
              <LogoMark />
              <span className="font-display text-sm uppercase tracking-tight">
                SMULE<span className="text-primary">·</span>DOWNLOADER
              </span>
            </Link>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="grid h-10 w-10 place-items-center border-2 border-foreground bg-primary text-primary-foreground shadow-[3px_3px_0_0_var(--foreground)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            <p className="eyebrow mb-4">✦ MENU</p>
            <ul className="divide-y-2 divide-foreground border-y-2 border-foreground">
              {nav.map((n) => (
                <li key={n.label}>
                  <Link
                    to={n.to}
                    hash={n.hash}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-4 py-3 font-display text-base uppercase tracking-tight transition hover:text-primary"
                    activeProps={{ className: "text-primary" }}
                  >
                    <span className="flex items-center gap-3"><n.Icon className="h-4 w-4" />{n.label}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3">
              <Link
                to="/"
                hash="downloader"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 border-2 border-foreground bg-primary px-6 py-4 font-display text-sm uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)]"
              >
                <Shuffle className="h-4 w-4" /> GRAB A LINK
              </Link>
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center border-2 border-foreground bg-background px-6 py-4 font-display text-sm uppercase tracking-wider shadow-[4px_4px_0_0_var(--foreground)]"
              >
                CONTACT US
              </Link>
            </div>

            <p className="mt-8 text-body-muted text-xs">
              We don't host or provide direct download links. Files stream from
              Smule's own CDN — Smule Downloader is a preview and helper tool only.
            </p>
          </nav>
        </div>
      )}
    </>
  );
}
