import { ContentStatus, OpportunityStatus, TrendStatus } from "@prisma/client";
import { analyzeContentWithAI } from "@/lib/ai";
import { collectUrl } from "@/lib/collect";
import { openAIModel } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

function uniqueSlug(title: string) {
  return `${slugify(title)}-${Date.now().toString(36)}`;
}

export async function collectContentFromUrl(input: { url: string; sourceId?: string | null }) {
  const existing = await prisma.contentItem.findFirst({
    where: {
      url: input.url,
      sourceId: input.sourceId || null
    }
  });

  if (existing) return existing;

  const collected = await collectUrl(input.url);
  return prisma.contentItem.create({
    data: {
      sourceId: input.sourceId || null,
      title: collected.title,
      url: input.url,
      rawContent: collected.rawContent,
      summary: collected.rawContent.slice(0, 280),
      status: ContentStatus.COLLECTED
    }
  });
}

export async function collectActiveSources() {
  const sources = await prisma.source.findMany({
    where: {
      isActive: true,
      url: { not: null }
    },
    orderBy: { createdAt: "desc" }
  });

  const result = {
    collected: 0,
    skipped: 0,
    failed: 0
  };

  for (const source of sources) {
    if (!source.url) continue;

    const existing = await prisma.contentItem.findFirst({
      where: {
        sourceId: source.id,
        url: source.url
      }
    });

    if (existing) {
      result.skipped += 1;
      continue;
    }

    try {
      await collectContentFromUrl({ url: source.url, sourceId: source.id });
      result.collected += 1;
    } catch (error) {
      await prisma.contentItem.create({
        data: {
          sourceId: source.id,
          title: `Collecte impossible - ${source.name}`,
          url: source.url,
          rawContent: source.description ?? source.url,
          summary: "La source n'a pas pu etre collectee automatiquement.",
          status: ContentStatus.ERROR,
          error: error instanceof Error ? error.message : "Erreur inconnue"
        }
      });
      result.failed += 1;
    }
  }

  return result;
}

export async function runAnalysis(contentItemId: string) {
  const item = await prisma.contentItem.findUnique({
    where: { id: contentItemId },
    include: { analysis: true }
  });

  if (!item) throw new Error("Contenu introuvable.");

  try {
    const structured = await analyzeContentWithAI({
      title: item.title,
      rawContent: item.rawContent,
      url: item.url
    });

    await prisma.analysis.upsert({
      where: { contentItemId },
      create: {
        contentItemId,
        model: openAIModel,
        summary: structured.summary,
        keySignals: structured.keySignals,
        technologies: structured.technologies,
        maturityScore: structured.maturityScore,
        impactScore: structured.impactScore,
        uncertainty: structured.uncertainty,
        cosmoFit: structured.cosmoFit,
        structuredJson: structured
      },
      update: {
        model: openAIModel,
        summary: structured.summary,
        keySignals: structured.keySignals,
        technologies: structured.technologies,
        maturityScore: structured.maturityScore,
        impactScore: structured.impactScore,
        uncertainty: structured.uncertainty,
        cosmoFit: structured.cosmoFit,
        structuredJson: structured
      }
    });

    for (const trend of structured.trends.slice(0, 3)) {
      const createdTrend = await prisma.trend.create({
        data: {
          title: trend.title,
          slug: uniqueSlug(trend.title),
          description: trend.description,
          status: trend.confidence > 70 ? TrendStatus.EMERGING : TrendStatus.WATCHING,
          confidence: trend.confidence,
          impact: trend.impact,
          horizon: trend.horizon,
          signals: trend.signals,
          links: {
            create: {
              contentItemId,
              relevance: Math.round((trend.confidence + trend.impact) / 2)
            }
          }
        }
      });

      const linkedOpportunities = structured.opportunities.slice(0, 2);
      for (const opportunity of linkedOpportunities) {
        await prisma.opportunity.create({
          data: {
            trendId: createdTrend.id,
            title: opportunity.title,
            slug: uniqueSlug(opportunity.title),
            type: opportunity.type,
            description: opportunity.description,
            targetCustomer: opportunity.targetCustomer,
            valueProposition: opportunity.valueProposition,
            firstExperiment: opportunity.firstExperiment,
            revenueHypothesis: opportunity.revenueHypothesis,
            costLevel: opportunity.costLevel,
            riskLevel: opportunity.riskLevel,
            score: opportunity.score,
            status: OpportunityStatus.IDEA
          }
        });
      }
    }

    return prisma.contentItem.update({
      where: { id: contentItemId },
      data: {
        status: ContentStatus.ANALYZED,
        summary: structured.summary,
        error: null
      }
    });
  } catch (error) {
    await prisma.contentItem.update({
      where: { id: contentItemId },
      data: {
        status: ContentStatus.ERROR,
        error: error instanceof Error ? error.message : "Erreur inconnue"
      }
    });
    throw error;
  }
}

export async function analyzePendingContent(limit = 20) {
  const items = await prisma.contentItem.findMany({
    where: {
      status: { in: [ContentStatus.COLLECTED, ContentStatus.DRAFT] }
    },
    orderBy: { createdAt: "asc" },
    take: limit
  });

  const result = {
    analyzed: 0,
    failed: 0,
    remaining: 0
  };

  for (const item of items) {
    try {
      await runAnalysis(item.id);
      result.analyzed += 1;
    } catch {
      result.failed += 1;
    }
  }

  result.remaining = await prisma.contentItem.count({
    where: {
      status: { in: [ContentStatus.COLLECTED, ContentStatus.DRAFT] }
    }
  });

  return result;
}

export async function generateWeeklyReport() {
  const [items, trends, opportunities] = await Promise.all([
    prisma.contentItem.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { analysis: true }
    }),
    prisma.trend.findMany({
      orderBy: [{ impact: "desc" }, { confidence: "desc" }],
      take: 6
    }),
    prisma.opportunity.findMany({
      orderBy: [{ score: "desc" }, { createdAt: "desc" }],
      take: 6,
      include: { trend: true }
    })
  ]);

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 6);
  const analyzedItems = items.filter((item) => item.analysis);

  const markdown = `# Rapport hebdomadaire Cosmo Horizon

## Synthèse exécutive
Spectra a traité ${analyzedItems.length} contenus analysés et fait remonter ${trends.length} tendances prioritaires. Le signal dominant concerne les agents IA opérationnels, les workflows automatisés et les interfaces capables de transformer une veille technologique en prototypes business rapides pour Cosmo.

## Tendances à surveiller
${trends
  .map(
    (trend) =>
      `- **${trend.title}** · Confiance ${trend.confidence}%, impact ${trend.impact}%. ${trend.description}`
  )
  .join("\n")}

## Opportunités recommandées
${opportunities
  .map(
    (opportunity) =>
      `- **${opportunity.title}** · Score ${opportunity.score}/100. ${opportunity.valueProposition} Première expérience: ${opportunity.firstExperiment}`
  )
  .join("\n")}

## Contenus sources
${items
  .map((item) => `- **${item.title}** · ${item.analysis?.summary ?? item.summary ?? "Signal collecté."}`)
  .join("\n")}

## Prochaines actions
- Choisir une opportunité prioritaire et la transformer en prototype testable en 5 jours.
- Relier chaque tendance forte à une offre Cosmo existante: audit IA, formation, agent PME, solution thérapeute ou expérience interactive.
- Nettoyer les sources bloquées et ajouter des contenus manuels lorsque la collecte automatique échoue.`;

  return prisma.weeklyReport.create({
    data: {
      title: `Rapport Cosmo Horizon - ${now.toLocaleDateString("fr-CH")}`,
      weekStart,
      weekEnd: now,
      markdown,
      highlights: {
        items: items.length,
        trends: trends.length,
        opportunities: opportunities.length
      }
    }
  });
}
