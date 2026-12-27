import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Link2,
  Loader2,
  Music,
  Video,
  Download,
  Info,
  X,
  ExternalLink,
  AlertTriangle,
  Check,
  Globe,
  Code2,
  Sparkles,
} from "lucide-react";
import { resolveSmule } from "@/lib/smule-resolve.functions";


type Resolved = {
  title: string;
  thumbnail: string;
  iframeUrl: string;
  streamUrl: string;
  contentType: string;
  kind: "audio" | "video";
};

type Item = {
  id: string;
  url: string;
  title: string;
  thumbnail: string;
  kind: "audio" | "video";
  savedAt: number;
};

const isSmuleUrl = (u: string) =>
  /^https?:\/\/(www\.)?smule\.com\/.+/i.test(u.trim());

const STEPS = [
  { icon: Globe, label: "Connecting to Smule", detail: "Loading performance page…" },
  { icon: Code2, label: "Reading performance details", detail: "Getting title and artwork…" },
  { icon: Sparkles, label: "Preparing your file", detail: "Almost ready…" },
] as const;

const STEP_MS = 2500;

export function Downloader({ compact = false }: { compact?: boolean }) {
  const resolve = useServerFn(resolveSmule);
  const [url, setUrl] = useState("");
  const [inlineErr, setInlineErr] = useState("");
  const [history, setHistory] = useState<Item[]>([]);
  const [notice, setNotice] = useState(true);

  // Modal state
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0); // 0..3 (3 = all done)
  const [modalErr, setModalErr] = useState("");
  const [result, setResult] = useState<Resolved | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);


  useEffect(() => {
    try {
      const raw = localStorage.getItem("smulegrab.history");
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  // Lock scroll while modal open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const persist = (next: Item[]) => {
    setHistory(next);
    try { localStorage.setItem("smulegrab.history", JSON.stringify(next)); } catch {}
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInlineErr("");
    if (submitting || open) return;
    if (!isSmuleUrl(url)) {
      setInlineErr("That's not a valid Smule URL. Try smule.com/recording/…");
      return;
    }

    // Show a brief loading state on the button before opening the modal —
    // feels more deliberate than an instant popup.
    setSubmitting(true);
    const currentUrl = url.trim();

    // Kick off the network request in parallel with the button-loading delay
    const fetchPromise = resolve({ data: { url: currentUrl } }) as Promise<Resolved>;
    const preDelay = new Promise<void>((r) => setTimeout(r, 2200));

    await preDelay;

    // Fully reset any previous run before opening
    setResult(null);
    setModalErr("");
    setStep(0);
    setCountdown(0);
    setOpen(true);
    setSubmitting(false);

    // Advance steps on a timer regardless of fetch speed (nice UX)
    const stepPromise = new Promise<void>((res) => {
      let i = 0;
      const id = setInterval(() => {
        i += 1;
        setStep(i);
        if (i >= STEPS.length) {
          clearInterval(id);
          res();
        }
      }, STEP_MS);
    });

    try {
      const [r] = await Promise.all([fetchPromise, stepPromise]);
      setResult(r);
      persist(
        [
          {
            id: crypto.randomUUID(),
            url: currentUrl,
            title: r.title,
            thumbnail: r.thumbnail,
            kind: r.kind,
            savedAt: Date.now(),
          },
          ...history.filter((h) => h.url !== currentUrl),
        ].slice(0, 20),
      );
    } catch (err) {
      // Ensure step animation is at least visible
      await stepPromise.catch(() => {});
      setModalErr(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  const startDownload = (mode: "video" | "audio" = result?.kind ?? "audio") => {
    if (!result) return;
    const effectiveKind = result.kind === "audio" ? "audio" : mode;
    const ext = effectiveKind === "video" ? "ts" : "m4a";
    const proxyUrl =
      `/api/public/download?to=${encodeURIComponent(result.streamUrl)}` +
      `&title=${encodeURIComponent(result.title)}` +
      `&kind=${effectiveKind}` +
      (result.kind === "video" && mode === "audio" ? "&audio=1" : "");
    const safeTitle = (result.title || "smule").replace(/[\\/:*?"<>|]+/g, " ").trim().slice(0, 120);
    const filename = `${safeTitle}.${ext}`;

    // Hide/reset the popup before handing off to the browser download UI.
    flushSync(() => closeModal());

    // Let the browser stream the download natively — avoids the "Resume"
    // stuck-state that comes from buffering into a Blob first.
    const a = document.createElement("a");
    a.href = proxyUrl;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    toast.success("Download started");
  };


  const openInNewTab = () => {
    if (!result) return;
    const goUrl =
      `/go?to=${encodeURIComponent(result.streamUrl)}` +
      `&title=${encodeURIComponent(result.title)}` +
      `&kind=${result.kind}`;
    // Reset first so the source tab never remains stuck on the loader/error modal.
    flushSync(() => closeModal());

    const win = window.open(goUrl, "_blank");
    if (!win) {
      window.location.assign(goUrl);
      return;
    }
    win.opener = null;
  };



  const closeModal = () => {
    setOpen(false);
    setStep(0);
    setResult(null);
    setModalErr("");
    setCountdown(0);
    setUrl("");
    setInlineErr("");
    if (timerRef.current) clearInterval(timerRef.current);
  };

  return (
    <div className={compact ? "" : "mx-auto max-w-3xl"}>
      <div className="border-2 border-foreground bg-card p-6 shadow-[8px_8px_0_0_var(--foreground)] md:p-8">
        {notice && (
          <div className="mb-5 flex items-start gap-3 border-2 border-foreground bg-secondary p-4 text-sm text-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1">
              We resolve the direct media link Smule already serves via its own CDN — nothing is re-hosted or transcoded.
            </p>
            <button onClick={() => setNotice(false)} aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <form onSubmit={submit} className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Link2 className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/60" />
            <input
              type="url"
              placeholder="PASTE SMULE LINK →"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (inlineErr) setInlineErr("");
              }}
              className="w-full border-2 border-foreground bg-background pl-11 pr-4 py-4 font-sans text-sm outline-none placeholder:text-foreground/50 focus:bg-secondary"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 border-2 border-foreground bg-primary px-6 py-4 font-display text-xs uppercase tracking-wider text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--foreground)] disabled:cursor-not-allowed disabled:opacity-80 disabled:hover:translate-y-0 disabled:hover:shadow-[4px_4px_0_0_var(--foreground)]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                PREPARING…
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                GET IT
              </>
            )}
          </button>
        </form>

        {inlineErr && (
          <p className="mt-3 flex items-start gap-2 text-sm font-bold text-primary">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {inlineErr.toUpperCase()}
          </p>
        )}
      </div>

      {history.length > 0 && !compact && (
        <div className="mt-8 w-full min-w-0 overflow-hidden">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h4 className="font-display text-sm uppercase tracking-wider">RECENT</h4>
            <button
              onClick={() => persist([])}
              className="shrink-0 font-display text-xs uppercase tracking-wider text-primary hover:underline"
            >
              CLEAR
            </button>
          </div>
          <ul className="grid gap-2">
            {history.slice(0, 5).map((h) => (
              <li
                key={h.id}
                className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-2 border-foreground bg-card p-3"
              >
                {h.thumbnail ? (
                  <img src={h.thumbnail} alt="" className="h-10 w-10 shrink-0 border border-foreground object-cover" width={40} height={40} loading="lazy" />
                ) : (
                  <div className="grid h-10 w-10 shrink-0 place-items-center border border-foreground bg-secondary">
                    {h.kind === "video" ? <Video className="h-4 w-4" /> : <Music className="h-4 w-4" />}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{h.title}</p>
                  <p className="truncate text-xs text-foreground/60">{h.url}</p>
                </div>
                <button
                  onClick={() => { setUrl(h.url); }}
                  className="shrink-0 font-display text-xs uppercase tracking-wider text-primary hover:underline"
                >
                  Reuse
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {open && (
        <DownloaderModal
          onClose={closeModal}
          step={step}
          result={result}
          err={modalErr}
          countdown={countdown}
          onDownload={startDownload}
          onOpenNewTab={openInNewTab}
        />
      )}


    </div>
  );
}

/* ---------------- Modal ---------------- */

function DownloaderModal({
  onClose,
  step,
  result,
  err,
  countdown,
  onDownload,
  onOpenNewTab,
}: {
  onClose: () => void;
  step: number;
  result: Resolved | null;
  err: string;
  countdown: number;
  onDownload: (mode?: "video" | "audio") => void;
  onOpenNewTab: () => void;
}) {
  const done = step >= STEPS.length;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/60 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg border-2 border-foreground bg-card shadow-[10px_10px_0_0_var(--foreground)] animate-scale-in"
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center border-2 border-foreground bg-background text-foreground shadow-[3px_3px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground hover:shadow-[4px_4px_0_0_var(--foreground)] sm:h-11 sm:w-11"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="border-b-2 border-foreground bg-primary px-5 py-4 pr-14 text-primary-foreground">
          <div className="font-display text-[10px] uppercase tracking-[0.25em] opacity-80">
            Smule · Downloader
          </div>
          <div className="mt-1 font-display text-lg uppercase">
            {err ? "Something went wrong" : done && result ? "Ready to download" : "Processing your link"}
          </div>
        </div>

        {/* Body */}
        <div className="p-5">
          {/* Steps */}
          {(!done || err) && (
            <ul className="space-y-3">
              {STEPS.map((s, i) => {
                const isActive = i === step && !err;
                const isDone = i < step && !err;
                const isErr = err && i === step;
                const Icon = s.icon;
                return (
                  <li
                    key={s.label}
                    className={`flex items-start gap-3 border-2 border-foreground p-3 transition ${
                      isActive ? "bg-secondary" : isDone ? "bg-background" : "bg-background opacity-50"
                    }`}
                  >
                    <div
                      className={`grid h-8 w-8 shrink-0 place-items-center border-2 border-foreground ${
                        isDone
                          ? "bg-primary text-primary-foreground"
                          : isActive
                          ? "bg-foreground text-background"
                          : isErr
                          ? "bg-primary text-primary-foreground"
                          : "bg-background text-foreground"
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-4 w-4" />
                      ) : isActive ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isErr ? (
                        <AlertTriangle className="h-4 w-4" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-xs uppercase tracking-wider">
                        Step {i + 1} · {s.label}
                      </div>
                      <div className="mt-0.5 text-xs text-foreground/70">
                        {isActive ? <TypingLine text={s.detail} /> : isDone ? "Done" : isErr ? err : "Waiting…"}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Ready — redesigned responsive result card */}
          {done && result && !err && (
            <div className="mt-4 animate-fade-in">
              {/* Success banner */}
              <div className="mb-4 flex items-center gap-2 border-2 border-foreground bg-primary px-3 py-2 text-primary-foreground">
                <Check className="h-4 w-4 shrink-0" />
                <span className="font-display text-[11px] uppercase tracking-[0.2em]">
                  File ready · pick an action
                </span>
              </div>

              {/* Preview row — image + meta */}
              <div className="border-2 border-foreground bg-background p-3 sm:p-4">
                <div className="grid grid-cols-[80px_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[128px_minmax(0,1fr)] sm:gap-4">
                  {result.thumbnail ? (
                    <img
                      src={result.thumbnail}
                      alt=""
                      className="h-20 w-20 shrink-0 border-2 border-foreground object-cover sm:h-32 sm:w-32"
                      
                      loading="lazy"
                    />
                  ) : (
                    <div className="grid h-20 w-20 shrink-0 place-items-center border-2 border-foreground bg-secondary sm:h-32 sm:w-32" >
                      {result.kind === "video" ? <Video className="h-8 w-8" /> : <Music className="h-8 w-8" />}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-[9px] uppercase tracking-[0.25em] text-foreground/60">
                      Your file
                    </p>
                    <p className="mt-1 line-clamp-2 break-words font-display text-sm uppercase leading-snug sm:text-base">
                      {result.title}
                    </p>
                    <div className="mt-2 inline-flex items-center gap-1.5 border-2 border-foreground bg-secondary px-2 py-1 font-display text-[9px] uppercase tracking-[0.2em]">
                      {result.kind === "video" ? <Video className="h-3 w-3" /> : <Music className="h-3 w-3" />}
                      {result.kind === "video" ? "Video · CDN" : "Audio · CDN"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions — video gets CDN open + force download; audio only opens the CDN */}
              <div className={`mt-4 grid gap-3 ${result.kind === "video" ? "sm:grid-cols-2" : ""}`}>
                <button
                  onClick={onOpenNewTab}
                  className="group flex items-center gap-3 border-2 border-foreground bg-primary p-4 text-left text-primary-foreground shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_var(--foreground)]"
                >
                  <div className="grid h-11 w-11 shrink-0 place-items-center border-2 border-primary-foreground/50 bg-primary-foreground/10">
                    {result.kind === "video" ? <ExternalLink className="h-4 w-4" /> : <Music className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-xs uppercase tracking-wider">
                      {result.kind === "video" ? "Open CDN Video" : "Open Audio CDN"}
                    </div>
                    <div className="text-[10px] uppercase tracking-widest opacity-80">
                      {result.kind === "video" ? "New tab · avoids resume errors" : "New tab · direct download"}
                    </div>
                  </div>
                </button>

                {result.kind === "video" && (
                  <button
                    onClick={() => onDownload("video")}
                    className="group flex items-center gap-3 border-2 border-foreground bg-background p-4 text-left shadow-[4px_4px_0_0_var(--foreground)] transition hover:-translate-y-0.5 hover:bg-secondary hover:shadow-[6px_6px_0_0_var(--foreground)]"
                  >
                    <div className="grid h-11 w-11 shrink-0 place-items-center border-2 border-foreground bg-secondary">
                      <Download className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-xs uppercase tracking-wider">Force Download</div>
                      <div className="text-[10px] uppercase tracking-widest text-foreground/60">
                        File save · fallback
                      </div>
                    </div>
                  </button>
                )}
              </div>






              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-foreground/30 pt-3">
                <span className="inline-flex items-center gap-1.5 font-display text-[10px] uppercase tracking-[0.2em] text-foreground/70">
                  <ExternalLink className="h-3 w-3" />
                  Direct CDN link
                </span>
                <span className="font-display text-[10px] uppercase tracking-[0.2em] text-foreground/60">
                  Direct from Smule · no re-host
                </span>
              </div>
            </div>
          )}





          {err && !result && (
            <button
              onClick={onClose}
              className="mt-4 w-full border-2 border-foreground bg-foreground px-4 py-3 font-display text-xs uppercase tracking-wider text-background hover:bg-primary hover:text-primary-foreground"
            >
              Close and try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* Typing dots animation for the active step's detail line */
function TypingLine({ text }: { text: string }) {
  const [dots, setDots] = useState("");
  useEffect(() => {
    const id = setInterval(() => {
      setDots((d) => (d.length >= 3 ? "" : d + "."));
    }, 250);
    return () => clearInterval(id);
  }, []);
  const base = text.replace(/…$/, "");
  return (
    <span className="font-mono">
      {base}
      <span className="text-primary">{dots || "."}</span>
    </span>
  );
}
