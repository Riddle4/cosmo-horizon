import { SourceType } from "@prisma/client";
import { collectActiveSourcesAction, createSourceAction } from "@/app/actions";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge, Field, Panel, inputClass } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SourcesPage() {
  const sources = await prisma.source.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } }
  });

  return (
    <AppShell>
      <PageHeader
        eyebrow="Veille"
        title="Sources"
        action={
          <form action={collectActiveSourcesAction}>
            <button className="min-h-10 rounded-md bg-sky-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
              Collecter les sources actives
            </button>
          </form>
        }
      >
        Ajoute les radars que Spectra doit suivre: URLs, newsletters, rapports, signaux manuels ou flux de veille.
      </PageHeader>

      <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <Panel>
          <h2 className="text-lg font-semibold text-white">Nouvelle source</h2>
          <form action={createSourceAction} className="mt-5 grid gap-4">
            <Field label="Nom">
              <input name="name" required className={inputClass} placeholder="MIT Technology Review" />
            </Field>
            <Field label="Type">
              <select name="type" className={inputClass} defaultValue="URL">
                {Object.values(SourceType).map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </Field>
            <Field label="URL">
              <input name="url" type="url" className={inputClass} placeholder="https://..." />
            </Field>
            <Field label="Description">
              <textarea name="description" className={inputClass} rows={4} placeholder="Pourquoi cette source compte pour Cosmo" />
            </Field>
            <label className="flex items-center gap-3 text-sm text-slate-300">
              <input name="isActive" type="checkbox" defaultChecked className="h-4 w-4 accent-sky-300" />
              Source active
            </label>
            <button className="min-h-11 rounded-md bg-sky-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
              Ajouter
            </button>
          </form>
        </Panel>

        <div className="grid gap-3">
          {sources.map((source) => (
            <Panel key={source.id} className="p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-white">{source.name}</h2>
                    <Badge tone={source.isActive ? "emerald" : "slate"}>{source.isActive ? "ACTIVE" : "PAUSE"}</Badge>
                    <Badge>{source.type}</Badge>
                  </div>
                  {source.description ? <p className="mt-2 text-sm text-slate-400">{source.description}</p> : null}
                  {source.url ? <p className="mt-2 break-all text-sm text-sky-200">{source.url}</p> : null}
                </div>
                <p className="text-sm text-slate-400">{source._count.items} contenus · {formatDate(source.createdAt)}</p>
              </div>
            </Panel>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
