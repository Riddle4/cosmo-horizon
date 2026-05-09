import Image from "next/image";
import Link from "next/link";
import { BarChart3, FileText, Lightbulb, Radar, Settings, Sparkles, Telescope } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: Radar },
  { href: "/sources", label: "Sources", icon: Telescope },
  { href: "/items", label: "Contenus", icon: FileText },
  { href: "/trends", label: "Tendances", icon: BarChart3 },
  { href: "/opportunities", label: "Opportunités", icon: Lightbulb },
  { href: "/reports", label: "Rapports", icon: Sparkles },
  { href: "/settings", label: "Réglages", icon: Settings }
];

export async function AppShell({ children }: { children: React.ReactNode }) {
  await requireAuth();

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="cosmo-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="relative grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-b border-sky-300/10 bg-slate-950/70 p-4 backdrop-blur-2xl lg:border-b-0 lg:border-r">
          <Link href="/dashboard" className="flex items-center gap-3">
            <Image
              src="/spectra.png"
              alt="Spectra"
              width={52}
              height={52}
              priority
              className="rounded-md border border-sky-300/20 object-cover"
            />
            <div>
              <p className="text-lg font-semibold text-white">Cosmo Horizon</p>
              <p className="text-xs text-sky-200">Spectra veille.</p>
            </div>
          </Link>
          <nav className="mt-8 grid gap-2">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md border border-transparent px-3 py-2.5 text-sm text-slate-300 transition hover:border-sky-300/15 hover:bg-sky-300/10 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4 text-sky-300" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <section className="px-4 py-6 sm:px-8 lg:px-10">{children}</section>
      </div>
    </main>
  );
}

export function PageHeader({
  eyebrow,
  title,
  children,
  action
}: {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow ? <p className="text-xs uppercase tracking-[0.3em] text-sky-300">{eyebrow}</p> : null}
        <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">{title}</h1>
        {children ? <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{children}</p> : null}
      </div>
      {action}
    </header>
  );
}
