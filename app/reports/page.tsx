import Link from "next/link";
import { generateReportAction } from "@/app/actions";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Badge, Panel } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const reports = await prisma.weeklyReport.findMany({
    orderBy: { createdAt: "desc" }
  });

  return (
    <AppShell>
      <PageHeader
        eyebrow="Synthese"
        title="Rapports hebdomadaires"
        action={
          <form action={generateReportAction}>
            <button className="min-h-10 rounded-md bg-sky-300 px-4 text-sm font-semibold text-slate-950 hover:bg-cyan-200">
              Generer un rapport
            </button>
          </form>
        }
      >
        Rapports Markdown prêts à être partagés en interne, alimentés par les contenus, tendances et opportunités stockés.
      </PageHeader>
      <section className="grid gap-4">
        {reports.map((report) => (
          <Link key={report.id} href={`/reports/${report.id}`} className="rounded-lg border border-sky-300/15 bg-slate-950/58 p-5 shadow-glow backdrop-blur-xl transition hover:border-sky-300/35">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-semibold text-white">{report.title}</h2>
                  <Badge tone={report.status === "PUBLISHED" ? "emerald" : "sky"}>{report.status}</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-400">
                  {formatDate(report.weekStart)} - {formatDate(report.weekEnd)}
                </p>
              </div>
              <p className="text-sm text-slate-500">{formatDate(report.createdAt)}</p>
            </div>
          </Link>
        ))}
      </section>
      {!reports.length ? <Panel><p className="text-sm text-slate-400">Aucun rapport pour le moment.</p></Panel> : null}
    </AppShell>
  );
}
