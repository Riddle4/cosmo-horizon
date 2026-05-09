import Link from "next/link";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge, Panel } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { scoreTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OpportunitiesPage() {
  const opportunities = await prisma.opportunity.findMany({
    orderBy: [{ score: "desc" }, { createdAt: "desc" }],
    include: { trend: true }
  });

  return (
    <AppShell>
      <PageHeader eyebrow="Business design" title="Opportunités">
        Pistes concrètes adaptées aux agents IA, outils PME, thérapeutes, formations, expériences interactives et prototypes Cosmo.
      </PageHeader>
      <section className="grid gap-4 lg:grid-cols-2">
        {opportunities.map((opportunity) => (
          <Link key={opportunity.id} href={`/opportunities/${opportunity.id}`} className="rounded-lg border border-sky-300/15 bg-slate-950/58 p-5 shadow-glow backdrop-blur-xl transition hover:border-sky-300/35">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="amber">{opportunity.type}</Badge>
              <Badge tone={opportunity.status === "SELECTED" ? "emerald" : "sky"}>{opportunity.status}</Badge>
            </div>
            <div className="mt-4 flex items-start justify-between gap-4">
              <h2 className="text-xl font-semibold text-white">{opportunity.title}</h2>
              <span className={`text-lg font-semibold ${scoreTone(opportunity.score)}`}>{opportunity.score}/100</span>
            </div>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">{opportunity.valueProposition}</p>
            <p className="mt-4 text-xs text-slate-500">{opportunity.trend?.title ?? "Sans tendance reliee"}</p>
          </Link>
        ))}
      </section>
      {!opportunities.length ? <Panel><p className="text-sm text-slate-400">Les opportunités seront créées pendant les analyses IA.</p></Panel> : null}
    </AppShell>
  );
}
