import { logoutAction, saveSettingAction } from "@/app/actions";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Field, Panel, inputClass } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await prisma.appSetting.findMany({ orderBy: { key: "asc" } });

  return (
    <AppShell>
      <PageHeader eyebrow="Systeme" title="Réglages">
        Paramètres applicatifs stockés en base. Les secrets restent exclusivement en variables d’environnement.
      </PageHeader>

      <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <Panel>
          <h2 className="text-lg font-semibold text-white">Nouveau paramètre</h2>
          <form action={saveSettingAction} className="mt-5 grid gap-4">
            <Field label="Clé">
              <input name="key" required className={inputClass} placeholder="weekly_focus" />
            </Field>
            <Field label="Valeur">
              <textarea name="value" required className={inputClass} rows={5} placeholder="Focus de la semaine" />
            </Field>
            <button className="min-h-11 rounded-md bg-sky-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
              Sauvegarder
            </button>
          </form>
          <form action={logoutAction} className="mt-4">
            <button className="min-h-11 w-full rounded-md border border-sky-200/20 bg-slate-950/60 px-4 text-sm font-semibold text-sky-100 hover:border-sky-200/40">
              Se déconnecter
            </button>
          </form>
        </Panel>

        <Panel>
          <h2 className="text-lg font-semibold text-white">Configuration</h2>
          <div className="mt-4 grid gap-3">
            <Config label="Base de donnees" value={process.env.DATABASE_URL ? "Configuree" : "Manquante"} />
            <Config label="OpenAI" value={process.env.OPENAI_API_KEY ? "Configure" : "Manquant"} />
            <Config label="Modele" value={process.env.OPENAI_MODEL ?? "gpt-5.1-mini"} />
            <Config label="Auth" value={process.env.APP_AUTH_TOKEN ? "Token actif" : "Dev sans token"} />
          </div>

          <h2 className="mt-8 text-lg font-semibold text-white">Paramètres en base</h2>
          <div className="mt-4 grid gap-3">
            {settings.map((setting) => (
              <div key={setting.id} className="rounded-md border border-sky-300/10 bg-slate-950/50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-white">{setting.key}</p>
                  <p className="text-xs text-slate-500">{formatDate(setting.updatedAt)}</p>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-400">{String(setting.value)}</p>
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </AppShell>
  );
}

function Config({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-sky-300/10 bg-slate-950/50 p-3">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="text-sm font-medium text-sky-100">{value}</p>
    </div>
  );
}
