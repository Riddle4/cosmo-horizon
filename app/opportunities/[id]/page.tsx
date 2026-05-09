import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge, Panel } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { scoreTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
    include: { trend: true }
  });

  if (!opportunity) return <AppShell><PageHeader title="Opportunité introuvable" /></AppShell>;

  return (
    <AppShell>
      <PageHeader eyebrow={opportunity.type} title={opportunity.title}>
        {opportunity.description}
      </PageHeader>
      <section className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Panel>
          <div className="grid gap-5">
            <Info title="Client cible" text={opportunity.targetCustomer} />
            <Info title="Proposition de valeur" text={opportunity.valueProposition} />
            <Info title="Premiere experimentation" text={opportunity.firstExperiment} />
            <Info title="Hypothese de revenu" text={opportunity.revenueHypothesis} />
          </div>
        </Panel>
        <Panel>
          <div className="flex flex-wrap gap-2">
            <Badge>{opportunity.status}</Badge>
            <Badge tone="amber">Cout {opportunity.costLevel}</Badge>
            <Badge tone="violet">Risque {opportunity.riskLevel}</Badge>
          </div>
          <p className={`mt-6 text-5xl font-semibold ${scoreTone(opportunity.score)}`}>{opportunity.score}</p>
          <p className="mt-2 text-sm text-slate-400">{"Score d'attractivite Spectra"}</p>
          {opportunity.trend ? (
            <p className="mt-6 rounded-md border border-sky-300/10 bg-slate-950/50 p-3 text-sm text-sky-100">
              Tendance: {opportunity.trend.title}
            </p>
          ) : null}
        </Panel>
      </section>
    </AppShell>
  );
}

function Info({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{title}</p>
      <p className="mt-2 text-slate-200">{text}</p>
    </div>
  );
}
