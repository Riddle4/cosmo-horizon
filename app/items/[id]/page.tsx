import Link from "next/link";
import { analyzeItemAction } from "@/app/actions";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge, Panel } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatDate, scoreTone } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await prisma.contentItem.findUnique({
    where: { id },
    include: {
      source: true,
      analysis: true,
      trendLinks: { include: { trend: true } }
    }
  });

  if (!item) {
    return <AppShell><PageHeader title="Contenu introuvable" /></AppShell>;
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow={item.source?.name ?? "Contenu"}
        title={item.title}
        action={
          <form action={analyzeItemAction}>
            <input type="hidden" name="id" value={item.id} />
            <button className="min-h-10 rounded-md bg-sky-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
              Analyser avec Spectra
            </button>
          </form>
        }
      >
        {item.url ? <a className="text-sky-200" href={item.url} target="_blank">{item.url}</a> : "Signal manuel stocke dans l'observatoire."}
      </PageHeader>

      <section className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="grid gap-6">
          <Panel>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={item.status === "ANALYZED" ? "emerald" : item.status === "ERROR" ? "amber" : "sky"}>{item.status}</Badge>
              <Badge tone="slate">{formatDate(item.createdAt)}</Badge>
            </div>
            {item.error ? <p className="mt-4 rounded-md border border-amber-300/25 bg-amber-400/10 p-3 text-sm text-amber-200">{item.error}</p> : null}
            <h2 className="mt-6 text-lg font-semibold text-white">Contenu brut</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-300">{item.rawContent}</p>
          </Panel>
        </div>

        <aside className="grid content-start gap-6">
          <Panel>
            <h2 className="text-lg font-semibold text-white">Analyse IA</h2>
            {item.analysis ? (
              <div className="mt-4 grid gap-4">
                <p className="text-sm leading-6 text-slate-300">{item.analysis.summary}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md border border-sky-300/10 bg-slate-950/50 p-3">
                    <p className="text-xs text-slate-500">Maturite</p>
                    <p className={`text-2xl font-semibold ${scoreTone(item.analysis.maturityScore)}`}>{item.analysis.maturityScore}</p>
                  </div>
                  <div className="rounded-md border border-sky-300/10 bg-slate-950/50 p-3">
                    <p className="text-xs text-slate-500">Impact</p>
                    <p className={`text-2xl font-semibold ${scoreTone(item.analysis.impactScore)}`}>{item.analysis.impactScore}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Fit Cosmo</p>
                  <p className="mt-2 text-sm text-slate-300">{item.analysis.cosmoFit}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(item.analysis.technologies as string[]).map((tech) => <Badge key={tech}>{tech}</Badge>)}
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">Aucune analyse sauvegardee pour ce contenu.</p>
            )}
          </Panel>

          <Panel>
            <h2 className="text-lg font-semibold text-white">Tendances liees</h2>
            <div className="mt-4 grid gap-2">
              {item.trendLinks.map((link) => (
                <Link key={link.id} href={`/trends/${link.trend.id}`} className="rounded-md border border-sky-300/10 bg-slate-950/50 p-3 text-sm text-sky-100">
                  {link.trend.title}
                </Link>
              ))}
              {!item.trendLinks.length ? <p className="text-sm text-slate-400">Aucun lien cree.</p> : null}
            </div>
          </Panel>
        </aside>
      </section>
    </AppShell>
  );
}
