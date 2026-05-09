import Link from "next/link";
import { analyzePendingItemsAction, collectUrlAction, createManualItemAction } from "@/app/actions";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge, Field, Panel, inputClass } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ItemsPage({
  searchParams
}: {
  searchParams: Promise<{
    analyzed?: string;
    collected?: string;
    failed?: string;
    remaining?: string;
    skipped?: string;
  }>;
}) {
  const params = await searchParams;
  const [items, sources, pendingCount] = await Promise.all([
    prisma.contentItem.findMany({
      orderBy: { createdAt: "desc" },
      include: { source: true, analysis: true }
    }),
    prisma.source.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.contentItem.count({ where: { status: { in: ["COLLECTED", "DRAFT"] } } })
  ]);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Collecte"
        title="Contenus"
        action={
          <form action={analyzePendingItemsAction}>
            <button
              disabled={pendingCount === 0}
              className="min-h-10 rounded-md bg-sky-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
            >
              Analyser les contenus en attente ({pendingCount})
            </button>
          </form>
        }
      >
        Stocke des articles, notes et signaux. Chaque contenu peut ensuite être analysé côté serveur par Spectra.
      </PageHeader>

      {params.collected || params.analyzed ? (
        <Panel className="mb-6 border-emerald-300/20 bg-emerald-400/10">
          <p className="text-sm text-emerald-100">
            {params.collected
              ? `Collecte terminee: ${params.collected} nouveaux contenus, ${params.skipped ?? 0} deja presents, ${params.failed ?? 0} erreurs.`
              : `Analyse terminee: ${params.analyzed} contenus analyses, ${params.failed ?? 0} erreurs, ${params.remaining ?? 0} restants.`}
          </p>
        </Panel>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <div className="grid gap-6">
          <Panel>
            <h2 className="text-lg font-semibold text-white">Collecter depuis une URL</h2>
            <form action={collectUrlAction} className="mt-5 grid gap-4">
              <Field label="Source">
                <select name="sourceId" className={inputClass} defaultValue="">
                  <option value="">Aucune</option>
                  {sources.map((source) => (
                    <option key={source.id} value={source.id}>{source.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="URL">
                <input name="url" type="url" required className={inputClass} placeholder="https://..." />
              </Field>
              <button className="min-h-11 rounded-md bg-sky-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
                Collecter
              </button>
            </form>
          </Panel>

          <Panel>
            <h2 className="text-lg font-semibold text-white">Ajout manuel</h2>
            <form action={createManualItemAction} className="mt-5 grid gap-4">
              <Field label="Source">
                <select name="sourceId" className={inputClass} defaultValue="">
                  <option value="">Aucune</option>
                  {sources.map((source) => (
                    <option key={source.id} value={source.id}>{source.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Titre">
                <input name="title" required className={inputClass} placeholder="Signal IA observe" />
              </Field>
              <Field label="URL optionnelle">
                <input name="url" type="url" className={inputClass} placeholder="https://..." />
              </Field>
              <Field label="Résumé">
                <input name="summary" className={inputClass} placeholder="Pourquoi ce signal est interessant" />
              </Field>
              <Field label="Contenu brut">
                <textarea name="rawContent" required className={inputClass} rows={8} placeholder="Colle ici le contenu a analyser" />
              </Field>
              <button className="min-h-11 rounded-md bg-sky-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
                Stocker
              </button>
            </form>
          </Panel>
        </div>

        <div className="grid gap-3">
          {items.map((item) => (
            <Link key={item.id} href={`/items/${item.id}`} className="rounded-lg border border-sky-300/15 bg-slate-950/58 p-4 shadow-glow backdrop-blur-xl transition hover:border-sky-300/35">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-white">{item.title}</h2>
                    <Badge tone={item.status === "ANALYZED" ? "emerald" : item.status === "ERROR" ? "amber" : "sky"}>{item.status}</Badge>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-400">{item.summary ?? item.analysis?.summary ?? item.rawContent.slice(0, 220)}</p>
                </div>
                <p className="shrink-0 text-sm text-slate-500">{item.source?.name ?? "Manuel"} · {formatDate(item.createdAt)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
