import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b-2 border-foreground bg-secondary">
      <div className="pointer-events-none absolute -right-8 top-8 hidden rotate-45 text-primary md:block">
        <svg width="120" height="120" viewBox="0 0 100 100" fill="currentColor">
          <path
            d="M50 5 L95 55 L60 55 L60 95 L40 95 L40 55 L5 55 Z"
            stroke="var(--foreground)"
            strokeWidth="3"
          />
        </svg>
      </div>
      <div className="relative mx-auto max-w-[1200px] px-6 py-20 md:py-28">
        {eyebrow && (
          <p className="mb-5 inline-block border-2 border-foreground bg-background px-3 py-1.5 font-display text-xs uppercase tracking-widest shadow-[3px_3px_0_0_var(--foreground)]">
            ✦ {eyebrow}
          </p>
        )}
        <h1 className="font-display text-5xl uppercase leading-[0.9] tracking-tight md:text-7xl lg:text-8xl">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-2xl text-base text-foreground/80 md:text-lg">{description}</p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
