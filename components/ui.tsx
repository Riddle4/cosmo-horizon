import Link from "next/link";
import { cn } from "@/lib/utils";

export function Panel({
  children,
  className
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-sky-300/15 bg-slate-950/58 p-5 shadow-glow backdrop-blur-xl",
        className
      )}
    >
      {children}
    </section>
  );
}

export function Badge({
  children,
  tone = "sky"
}: {
  children: React.ReactNode;
  tone?: "sky" | "emerald" | "amber" | "violet" | "slate";
}) {
  const tones = {
    sky: "border-sky-300/25 bg-sky-400/10 text-sky-200",
    emerald: "border-emerald-300/25 bg-emerald-400/10 text-emerald-200",
    amber: "border-amber-300/25 bg-amber-400/10 text-amber-200",
    violet: "border-violet-300/25 bg-violet-400/10 text-violet-200",
    slate: "border-slate-300/15 bg-slate-400/10 text-slate-200"
  };
  return (
    <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-xs font-medium", tones[tone])}>
      {children}
    </span>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary"
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-10 items-center justify-center rounded-md px-4 text-sm font-semibold transition",
        variant === "primary"
          ? "bg-sky-300 text-slate-950 hover:bg-cyan-200"
          : "border border-sky-200/20 bg-slate-950/60 text-sky-100 hover:border-sky-200/40"
      )}
    >
      {children}
    </Link>
  );
}

export function Metric({
  label,
  value,
  detail
}: {
  label: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <Panel className="p-4">
      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
      {detail ? <p className="mt-2 text-sm text-slate-400">{detail}</p> : null}
    </Panel>
  );
}

export function Field({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-2 text-sm text-slate-300">
      <span>{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "min-h-11 rounded-md border border-sky-200/15 bg-slate-950/75 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-300/60";
