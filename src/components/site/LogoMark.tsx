type Tone = "dark" | "light";

export function LogoMark({
  size = 40,
  tone = "dark",
  className = "",
}: {
  size?: number;
  tone?: Tone;
  className?: string;
}) {
  // dark tone: orange badge, cream glyph (for light backgrounds — header)
  // light tone: cream badge, orange glyph (for dark backgrounds — footer)
  const badgeBg = tone === "dark" ? "var(--primary)" : "var(--background)";
  const glyph = tone === "dark" ? "var(--background)" : "var(--primary)";
  const stroke = "var(--foreground)";
  const shadow =
    tone === "dark"
      ? "3px 3px 0 0 var(--foreground)"
      : "3px 3px 0 0 var(--primary)";

  return (
    <span
      className={`inline-grid shrink-0 place-items-center border-2 ${className}`}
      style={{
        width: size,
        height: size,
        background: badgeBg,
        borderColor: stroke,
        boxShadow: shadow,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        width={size * 0.62}
        height={size * 0.62}
        fill="none"
      >
        {/* mic capsule */}
        <rect
          x="11"
          y="4"
          width="10"
          height="12"
          rx="5"
          stroke={glyph}
          strokeWidth="2.5"
        />
        {/* mic grill line */}
        <path
          d="M13 9 H19 M13 12 H19"
          stroke={glyph}
          strokeWidth="1.5"
          strokeLinecap="square"
        />
        {/* arrow shaft */}
        <path
          d="M16 16 V24"
          stroke={glyph}
          strokeWidth="3"
          strokeLinecap="square"
        />
        {/* arrow head */}
        <path
          d="M9 22 L16 29 L23 22"
          stroke={glyph}
          strokeWidth="3"
          strokeLinejoin="miter"
          strokeLinecap="square"
          fill="none"
        />
      </svg>
    </span>
  );
}
