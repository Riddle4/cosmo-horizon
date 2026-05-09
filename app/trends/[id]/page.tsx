import Link from "next/link";
import { ExternalLink, FileText } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge, Panel } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { scoreTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TrendDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trend = await prisma.trend.findUnique({
    where: { id },
    include: {
      links: { include: { contentItem: true } },
      opportunities: { orderBy: { score: "desc" } }
    }
  });

  if (!trend) return <AppShell><PageHeader title="Tendance introuvable" /></AppShell>;
  const signals = trend.signals as string[];

  return (
    <AppShell>
      <PageHeader eyebrow={trend.status} title={trend.title}>{trend.description}</PageHeader>
      <section className="grid gap-6 xl:grid-cols-[1fr_390px]">
        <Panel>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><p className="text-xs text-slate-500">Confiance</p><p className={`text-3xl font-semibold ${scoreTone(trend.confidence)}`}>{trend.confidence}%</p></div>
            <div><p className="text-xs text-slate-500">Impact</p><p className={`text-3xl font-semibold ${scoreTone(trend.impact)}`}>{trend.impact}%</p></div>
            <div><p className="text-xs text-slate-500">Horizon</p><p className="text-3xl font-semibold text-sky-200">{trend.horizon}</p></div>
          </div>
          <h2 className="mt-8 text-lg font-semibold text-white">Signaux</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {signals.map((signal) => <Badge key={signal} tone="violet">{signal}</Badge>)}
          </div>
          <h2 className="mt-8 text-lg font-semibold text-white">Contenus sources</h2>
          <div className="mt-3 grid gap-3">
            {trend.links.map((link) => (
              <div
                key={link.id}
                className="rounded-md border border-sky-300/10 bg-slate-950/50 p-4"
              >
                <p className="font-medium text-white">{link.contentItem.title}</p>
                {link.contentItem.summary ? (
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                    {link.contentItem.summary}
                  </p>
                ) : null}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/items/${link.contentItem.id}`}
                    className="inline-flex min-h-9 items-center gap-2 rounded-md border border-sky-200/20 bg-slate-950/60 px-3 text-sm font-semibold text-sky-100 transition hover:border-sky-200/40"
                  >
                    <FileText className="h-4 w-4" />
                    Fiche Spectra
                  </Link>
                  {link.contentItem.url ? (
                    <a
                      href={link.contentItem.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-9 items-center gap-2 rounded-md bg-sky-300 px-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Article complet
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <h2 className="text-lg font-semibold text-white">Opportunités Cosmo</h2>
          <div className="mt-4 grid gap-3">
            {trend.opportunities.map((opportunity) => (
              <Link key={opportunity.id} href={`/opportunities/${opportunity.id}`} className="rounded-md border border-sky-300/10 bg-slate-950/50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-white">{opportunity.title}</p>
                  <span className={`text-sm font-semibold ${scoreTone(opportunity.score)}`}>{opportunity.score}</span>
                </div>
                <p className="mt-2 text-sm text-slate-400">{opportunity.firstExperiment}</p>
              </Link>
            ))}
          </div>
        </Panel>
      </section>
    </AppShell>
  );
}
