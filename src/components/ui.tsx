import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "ghost" }) {
  const styles = {
    primary: "bg-zinc-900 text-white hover:bg-zinc-700 disabled:bg-zinc-400",
    secondary: "border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 disabled:text-zinc-400",
    danger: "border border-red-300 bg-white text-red-700 hover:bg-red-50 disabled:text-red-300",
    ghost: "text-zinc-600 hover:text-zinc-900 disabled:text-zinc-300",
  }[variant];
  return <button className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${styles} ${className}`} {...props} />;
}

export function Card({ title, actions, children, className = "", id }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`rounded-lg border border-zinc-200 bg-white ${className}`}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-zinc-800">{title}</h2>
          <div className="flex items-center gap-2">{actions}</div>
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

const BADGE_COLORS: Record<string, string> = {
  open: "bg-blue-50 text-blue-700",
  investigating: "bg-amber-50 text-amber-700",
  awaiting_approval: "bg-violet-50 text-violet-700",
  replied: "bg-emerald-50 text-emerald-700",
  fix_in_progress: "bg-amber-50 text-amber-700",
  pr_opened: "bg-emerald-50 text-emerald-700",
  resolved: "bg-zinc-100 text-zinc-600",
  closed: "bg-zinc-100 text-zinc-600",
  completed: "bg-emerald-50 text-emerald-700",
  running: "bg-amber-50 text-amber-700",
  dispatched: "bg-amber-50 text-amber-700",
  created: "bg-zinc-100 text-zinc-600",
  failed: "bg-red-50 text-red-700",
  expired: "bg-red-50 text-red-700",
  cancelled: "bg-zinc-100 text-zinc-600",
  draft: "bg-violet-50 text-violet-700",
  sent: "bg-emerald-50 text-emerald-700",
  send_failed: "bg-red-50 text-red-700",
  discarded: "bg-zinc-100 text-zinc-500",
  present: "bg-emerald-50 text-emerald-700",
  missing: "bg-red-50 text-red-700",
  unknown: "bg-zinc-100 text-zinc-600",
  high: "bg-red-50 text-red-700",
  critical: "bg-red-100 text-red-800",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-zinc-100 text-zinc-600",
  merged: "bg-violet-50 text-violet-700",
  passed: "bg-emerald-50 text-emerald-700",
  timed_out: "bg-red-50 text-red-700",
  tests_failed: "bg-red-50 text-red-700",
  scope_violation: "bg-red-50 text-red-700",
  no_change: "bg-zinc-100 text-zinc-600",
  not_run: "bg-zinc-100 text-zinc-600",
  not_configured: "bg-zinc-100 text-zinc-600",
};

export function Badge({ value, label }: { value: string; label?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${BADGE_COLORS[value] ?? "bg-zinc-100 text-zinc-700"}`}>
      {label ?? value.replace(/_/g, " ")}
    </span>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
      {children}
    </p>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-8 text-center">
      <p className="font-medium text-zinc-800">{title}</p>
      {children && <div className="mt-1 text-sm text-zinc-500">{children}</div>}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return <p className="text-sm text-zinc-500">{label}</p>;
}

export const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200";

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
