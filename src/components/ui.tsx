import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

// Shared building blocks for the signed-in app. Colours and sizes come from globals.css.

type Variant = "primary" | "secondary" | "danger" | "ghost";

const BUTTON: Record<Variant, string> = {
  primary: "bg-brand text-white shadow-sm hover:bg-brand-hover disabled:bg-zinc-300 disabled:shadow-none",
  secondary: "border border-line bg-white text-ink shadow-card hover:border-zinc-300 hover:bg-zinc-50 disabled:text-zinc-400",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50 disabled:text-red-300",
  ghost: "text-zinc-600 hover:bg-zinc-100 hover:text-ink disabled:text-zinc-300 disabled:hover:bg-transparent",
};

export const buttonClass = (variant: Variant = "primary", size: "md" | "lg" = "md") =>
  `inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:cursor-not-allowed ${
    size === "lg" ? "min-h-11 px-5 text-[15px]" : "min-h-9 px-3.5 text-sm"
  } ${BUTTON[variant]}`;

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "md" | "lg" }) {
  return <button className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}

/** A link that looks like a button. */
export function ButtonLink({ href, variant = "primary", size = "md", className = "", children }: { href: string; variant?: Variant; size?: "md" | "lg"; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={`${buttonClass(variant, size)} ${className}`}>
      {children}
    </Link>
  );
}

export function Card({
  title,
  description,
  actions,
  children,
  className = "",
  id,
  flush = false,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
  /** No padding around the body (lists and tables that run edge to edge). */
  flush?: boolean;
}) {
  return (
    <section id={id} className={`scroll-mt-6 rounded-xl border border-line bg-white shadow-card ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

/** The top of every app page: one H1, a line of help and the main actions. */
export function PageHeader({ title, description, actions, back }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-ink">
            <span aria-hidden="true">←</span> {back.label}
          </Link>
        )}
        <h1 className="text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] text-ink">{title}</h1>
        {description && <p className="mt-1.5 max-w-[640px] text-[15px] text-zinc-600">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

type Tone = "brand" | "wait" | "work" | "ok" | "bad" | "muted" | "violet";

const TONE: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand ring-brand-line",
  wait: "bg-accent-soft text-[#b93a12] ring-[#ffd3c2]",
  work: "bg-amber-50 text-amber-800 ring-amber-200",
  ok: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  bad: "bg-red-50 text-red-700 ring-red-200",
  muted: "bg-zinc-100 text-zinc-600 ring-zinc-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
};

const DOT: Record<Tone, string> = {
  brand: "bg-brand",
  wait: "bg-accent",
  work: "bg-amber-500",
  ok: "bg-emerald-500",
  bad: "bg-red-500",
  muted: "bg-zinc-400",
  violet: "bg-violet-500",
};

// Orange means "a person needs to act". Amber means "working on it".
const BADGE_TONES: Record<string, Tone> = {
  open: "brand",
  investigating: "work",
  awaiting_approval: "wait",
  replied: "ok",
  fix_in_progress: "work",
  pr_opened: "ok",
  resolved: "muted",
  closed: "muted",
  completed: "ok",
  running: "work",
  dispatched: "work",
  created: "muted",
  failed: "bad",
  expired: "bad",
  cancelled: "muted",
  draft: "wait",
  sent: "ok",
  send_failed: "bad",
  discarded: "muted",
  present: "ok",
  missing: "bad",
  unknown: "muted",
  high: "bad",
  critical: "bad",
  medium: "work",
  low: "muted",
  merged: "violet",
  passed: "ok",
  timed_out: "bad",
  tests_failed: "bad",
  scope_violation: "bad",
  no_change: "muted",
  not_run: "muted",
  not_configured: "muted",
};

export function Badge({ value, label, dot = true }: { value: string; label?: string; dot?: boolean }) {
  const tone = BADGE_TONES[value] ?? "muted";
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${TONE[tone]}`}>
      {dot && <span aria-hidden="true" className={`size-1.5 rounded-full ${DOT[tone]}`} />}
      {label ?? value.replace(/_/g, " ")}
    </span>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
      {children}
    </p>
  );
}

export function Empty({ title, children, icon }: { title: string; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
      {icon && <div className="mb-3 grid size-11 place-items-center rounded-full bg-brand-soft text-brand">{icon}</div>}
      <p className="font-display text-[17px] font-semibold text-ink">{title}</p>
      {children && <div className="mt-1.5 max-w-[460px] text-sm text-zinc-600">{children}</div>}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <p role="status" className="flex items-center gap-2.5 py-2 text-sm text-zinc-500">
      <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-zinc-200 border-t-brand" />
      {label}
    </p>
  );
}

/** Round initials for a person or company. */
export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" }) {
  const initials =
    name
      .replace(/\(.*?\)/g, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "?";
  const hues = ["bg-brand-soft text-brand", "bg-accent-soft text-[#b93a12]", "bg-emerald-50 text-emerald-800", "bg-violet-50 text-violet-700", "bg-amber-50 text-amber-800"];
  const hue = hues[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-semibold ${size === "sm" ? "size-7 text-xs" : "size-9 text-sm"} ${hue}`}>
      {initials}
    </span>
  );
}

/** A row of choices where one is selected (filters, views). */
export function Segmented<K extends string>({ options, value, onChange, label }: { options: ReadonlyArray<{ key: K; label: ReactNode }>; value: K; onChange: (k: K) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex w-fit max-w-full flex-wrap gap-1 self-start rounded-lg border border-line bg-white p-1 shadow-card">
      {options.map((o) => (
        <button
          key={o.key}
          role="tab"
          aria-selected={value === o.key}
          onClick={() => onChange(o.key)}
          className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors ${
            value === o.key ? "bg-ink text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A big number with a label, optionally a link. */
export function Stat({ label, value, hint, href, tone }: { label: string; value: ReactNode; hint?: ReactNode; href?: string; tone?: "wait" | "bad" }) {
  const body = (
    <>
      <p className="text-sm font-medium text-zinc-600">{label}</p>
      <p className={`mt-1 font-display text-[30px] leading-none font-semibold tracking-[-0.02em] ${tone === "wait" ? "text-[#c2410c]" : tone === "bad" ? "text-red-700" : "text-ink"}`}>{value}</p>
      {hint && <p className="mt-2 text-xs text-zinc-500">{hint}</p>}
    </>
  );
  const cls = "block rounded-xl border border-line bg-white p-4 shadow-card";
  return href ? (
    <Link href={href} className={`${cls} transition hover:-translate-y-px hover:border-zinc-300 hover:shadow-lift`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-ink shadow-card outline-none transition placeholder:text-zinc-400 focus:border-brand focus:ring-3 focus:ring-brand/15 disabled:bg-zinc-50";

export const labelClass = "flex flex-col gap-1.5 text-sm font-medium text-zinc-800";

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
