import { PRODUCT } from "@/lib/product";

/** The mark: a speech bubble that closes into a loop, with the orange "answered" dot. */
export function LogoMark({ size = 26, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill={dark ? "#ffffff" : "#1240e0"} />
      <path
        d="M16 7.5c-5 0-9 3.5-9 8 0 2.3 1 4.3 2.7 5.8L9 25l4.3-1.8c.9.2 1.8.3 2.7.3 5 0 9-3.5 9-8"
        fill="none"
        stroke={dark ? "#1240e0" : "#ffffff"}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23.2" cy="10.3" r="2.6" fill="#ff6a3d" />
    </svg>
  );
}

export function Logo({ dark = false, size = 26 }: { dark?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark size={size} dark={dark} />
      <span className={`font-display text-[19px] leading-none font-bold tracking-[-0.03em] ${dark ? "text-white" : "text-ink"}`}>{PRODUCT.name}</span>
    </span>
  );
}
