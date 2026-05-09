import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowUpRight, BrainCircuit, FileText, Lightbulb, Radar } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge, ButtonLink, Metric, Panel } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatDate, scoreTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [sources, items, analyses, trends, opportunities, reports, latestItems, topOpportunities] =
    await Promise.all([
      prisma.source.count(),
      prisma.contentItem.count(),
      prisma.analysis.count(),
      prisma.trend.count(),
      prisma.opportunity.count(),
      prisma.weeklyReport.count(),
      prisma.contentItem.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { analysis: true } }),
      prisma.opportunity.findMany({ orderBy: { score: "desc" }, take: 4, include: { trend: true } })
    ]);

  return (
    <AppShell>
      <PageHeader eyebrow="Cosmo Horizon" title="L’observatoire IA du futur.">
        Spectra surveille les signaux technologiques, structure les analyses et transforme les tendances en pistes business pour Cosmo.
      </PageHeader>

      <section className="grid gap-6 2xl:grid-cols-[1.25fr_0.75fr]">
        <Panel className="relative overflow-hidden p-0">
          <div className="grid min-h-[390px] gap-6 xl:grid-cols-[1fr_360px]">
            <div className="p-6 sm:p-8">
              <Badge tone="violet">Agent actif: Spectra</Badge>
              <h2 className="mt-6 max-w-2xl text-3xl font-semibold leading-tight text-white sm:text-4xl">
                Cockpit de veille prospective pour capter les prochaines fenêtres d’opportunité.
              </h2>
              <p className="mt-5 max-w-2xl text-slate-300">
                Collecte, analyse JSON, signaux faibles, tendances et rapports sont centralisés dans une base privée prête pour Render ou Vercel.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/items">Analyser les contenus</ButtonLink>
                <ButtonLink href="/reports" variant="secondary">Rapports</ButtonLink>
              </div>
            </div>
            <div className="relative min-h-[320px] overflow-hidden border-t border-sky-300/10 lg:border-l lg:border-t-0">
              <Image
                src="/spectra.png"
                alt="Spectra, agent IA de Cosmo Horizon"
                fill
                priority
                sizes="(min-width: 1280px) 360px, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 rounded-md border border-sky-300/20 bg-slate-950/70 p-4 backdrop-blur">
                <p className="text-sm font-semibold text-white">Spectra</p>
                <p className="mt-1 text-xs text-slate-300">Analyse les signaux emergents et propose des experimentations Cosmo.</p>
              </div>
            </div>
          </div>
        </Panel>

        <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-1">
          <Metric label="Sources" value={sources} detail="Canaux de veille actifs ou manuels" />
          <Metric label="Analyses IA" value={analyses} detail={`${items} contenus stockes`} />
          <Metric label="Tendances" value={trends} detail="Signaux regroupes par Spectra" />
          <Metric label="Rapports" value={reports} detail={`${opportunities} opportunites detectees`} />
        </div>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel>
          <div className="mb-4 flex items-center gap-2">
            <Radar className="h-5 w-5 text-sky-300" />
            <h2 className="text-lg font-semibold text-white">Derniers contenus</h2>
          </div>
          <div className="grid gap-3">
            {latestItems.map((item) => (
              <Link key={item.id} href={`/items/${item.id}`} className="rounded-md border border-sky-300/10 bg-slate-950/50 p-4 transition hover:border-sky-300/30">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-white">{item.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-400">{item.summary ?? item.analysis?.summary ?? item.rawContent.slice(0, 140)}</p>
                  </div>
                  <Badge tone={item.status === "ANALYZED" ? "emerald" : item.status === "ERROR" ? "amber" : "sky"}>{item.status}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel>
          <div className="mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-300" />
            <h2 className="text-lg font-semibold text-white">Opportunités prioritaires</h2>
          </div>
          <div className="grid gap-3">
            {topOpportunities.map((opportunity) => (
              <Link key={opportunity.id} href={`/opportunities/${opportunity.id}`} className="rounded-md border border-sky-300/10 bg-slate-950/50 p-4 transition hover:border-sky-300/30">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-white">{opportunity.title}</p>
                  <span className={`text-sm font-semibold ${scoreTone(opportunity.score)}`}>{opportunity.score}/100</span>
                </div>
                <p className="mt-2 text-sm text-slate-400">{opportunity.valueProposition}</p>
                <p className="mt-3 text-xs text-slate-500">{opportunity.trend?.title ?? "Sans tendance"} · {formatDate(opportunity.createdAt)}</p>
              </Link>
            ))}
          </div>
        </Panel>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/sources", label: "Configurer les sources", icon: Activity },
          { href: "/items", label: "Collecter un contenu", icon: FileText },
          { href: "/reports", label: "Generer le rapport", icon: BrainCircuit }
        ].map((item) => (
          <Link key={item.href} href={item.href} className="flex items-center justify-between rounded-lg border border-sky-300/15 bg-slate-950/50 p-4 text-sm font-semibold text-sky-100 hover:border-sky-300/35">
            <span className="flex items-center gap-3"><item.icon className="h-4 w-4 text-sky-300" />{item.label}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        ))}
      </section>
    </AppShell>
  );
}
