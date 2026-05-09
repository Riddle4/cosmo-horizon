import Link from "next/link";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge, Panel } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { scoreTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TrendsPage() {
  const trends = await prisma.trend.findMany({
    orderBy: [{ impact: "desc" }, { confidence: "desc" }],
    include: { _count: { select: { links: true, opportunities: true } } }
  });

  return (
    <AppShell>
      <PageHeader eyebrow="Prospective" title="Tendances">
        Les tendances émergentes consolidées par Spectra à partir des contenus analysés.
      </PageHeader>
      <section className="grid gap-4 lg:grid-cols-2">
        {trends.map((trend) => (
          <Link key={trend.id} href={`/trends/${trend.id}`} className="rounded-lg border border-sky-300/15 bg-slate-950/58 p-5 shadow-glow backdrop-blur-xl transition hover:border-sky-300/35">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={trend.status === "CONFIRMED" ? "emerald" : trend.status === "EMERGING" ? "violet" : "sky"}>{trend.status}</Badge>
              <Badge tone="slate">{trend.horizon}</Badge>
            </div>
            <h2 className="mt-4 text-xl font-semibold text-white">{trend.title}</h2>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">{trend.description}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div><p className="text-xs text-slate-500">Confiance</p><p className={`text-2xl font-semibold ${scoreTone(trend.confidence)}`}>{trend.confidence}%</p></div>
              <div><p className="text-xs text-slate-500">Impact</p><p className={`text-2xl font-semibold ${scoreTone(trend.impact)}`}>{trend.impact}%</p></div>
            </div>
            <p className="mt-4 text-xs text-slate-500">{trend._count.links} contenus · {trend._count.opportunities} opportunites</p>
          </Link>
        ))}
      </section>
      {!trends.length ? <Panel><p className="text-sm text-slate-400">Analyse un contenu pour faire apparaitre les premieres tendances.</p></Panel> : null}
    </AppShell>
  );
}
