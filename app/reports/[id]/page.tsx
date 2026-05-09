import { AppShell, PageHeader } from "@/components/app-shell";
import { MarkdownReport } from "@/components/markdown-report";
import { Badge, Panel } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ReportDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ analyzed?: string; failed?: string; remaining?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const report = await prisma.weeklyReport.findUnique({ where: { id } });

  if (!report) return <AppShell><PageHeader title="Rapport introuvable" /></AppShell>;

  return (
    <AppShell>
      <PageHeader eyebrow="Rapport" title={report.title}>
        {formatDate(report.weekStart)} - {formatDate(report.weekEnd)}
      </PageHeader>
      <Panel>
        <Badge tone={report.status === "PUBLISHED" ? "emerald" : "sky"}>{report.status}</Badge>
        {query.analyzed ? (
          <p className="mt-4 rounded-md border border-emerald-300/20 bg-emerald-400/10 p-3 text-sm text-emerald-100">
            Analyse terminee: {query.analyzed} contenus analyses, {query.failed ?? 0} erreurs, {query.remaining ?? 0} restants.
          </p>
        ) : null}
        <div className="mt-6 rounded-lg border border-sky-300/10 bg-slate-950/55 p-5 sm:p-7">
          <MarkdownReport markdown={report.markdown} />
        </div>
      </Panel>
    </AppShell>
  );
}
