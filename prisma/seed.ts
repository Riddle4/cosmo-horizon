import {
  ContentStatus,
  CostLevel,
  OpportunityStatus,
  OpportunityType,
  PrismaClient,
  ReportStatus,
  RiskLevel,
  SourceType,
  TrendStatus
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.trendContentLink.deleteMany();
  await prisma.analysis.deleteMany();
  await prisma.opportunity.deleteMany();
  await prisma.trend.deleteMany();
  await prisma.contentItem.deleteMany();
  await prisma.source.deleteMany();
  await prisma.weeklyReport.deleteMany();
  await prisma.appSetting.deleteMany();

  const sources = await Promise.all([
    prisma.source.create({
      data: {
        name: "MIT Technology Review",
        type: SourceType.URL,
        url: "https://www.technologyreview.com",
        description: "Signaux IA, robotique, biotech et impacts societaux."
      }
    }),
    prisma.source.create({
      data: {
        name: "Cosmo Field Notes",
        type: SourceType.MANUAL,
        description: "Observations internes sur les besoins PME, therapie et experiences interactives."
      }
    })
  ]);

  const item = await prisma.contentItem.create({
    data: {
      sourceId: sources[0].id,
      title: "Les agents IA specialises deviennent des interfaces metier",
      url: "https://example.com/agents-specialises",
      summary:
        "Les agents IA evoluent vers des workflows verticaux capables de coordonner outils, memoire et actions metier.",
      rawContent:
        "Une nouvelle generation d'agents IA specialises arrive dans les entreprises. Ils connectent documents, CRM, calendriers et outils metier pour executer des taches suivies. Les PME cherchent des solutions simples, auditees et configurables. Les secteurs sensibles comme la therapie exigent une approche responsable, explicable et centree sur l'humain.",
      status: ContentStatus.ANALYZED
    }
  });

  await prisma.analysis.create({
    data: {
      contentItemId: item.id,
      model: "seed",
      summary:
        "Les agents IA verticaux ouvrent une opportunite pour des assistants PME et des copilotes specialises pour praticiens.",
      keySignals: ["workflows verticaux", "memoire outil", "PME sans equipe IA"],
      technologies: ["agents IA", "RAG", "automatisation"],
      maturityScore: 72,
      impactScore: 86,
      uncertainty: "La qualite d'integration et la confiance utilisateur restent les principaux facteurs de risque.",
      cosmoFit:
        "Tres fort: Cosmo peut prototyper des agents metier, les auditer, puis les transformer en formations et offres recurrentes.",
      structuredJson: {
        summary: "Seed analysis",
        keySignals: ["agents metier"],
        technologies: ["AI agents"]
      }
    }
  });

  const trend = await prisma.trend.create({
    data: {
      title: "Agents IA verticaux pour micro-equipes",
      slug: "agents-ia-verticaux-micro-equipes",
      description:
        "Des agents focalises sur un metier precis deviennent plus utiles que des assistants generalistes pour les petites structures.",
      status: TrendStatus.EMERGING,
      confidence: 78,
      impact: 88,
      horizon: "3-9 mois",
      signals: ["adoption PME", "outils no-code", "besoin de confiance"],
      links: {
        create: {
          contentItemId: item.id,
          relevance: 86
        }
      }
    }
  });

  await prisma.opportunity.createMany({
    data: [
      {
        trendId: trend.id,
        title: "Audit Agent IA pour PME",
        slug: "audit-agent-ia-pme",
        type: OpportunityType.AUDIT,
        description:
          "Diagnostic court pour identifier les processus PME automatisables avec un agent IA responsable.",
        targetCustomer: "Dirigeants PME suisses et francophones",
        valueProposition:
          "Une feuille de route claire, priorisee et realiste pour passer de curiosite IA a prototype utile.",
        firstExperiment: "Pack audit 90 minutes + cartographie de 3 workflows + prototype low-code.",
        revenueHypothesis: "Forfait audit puis accompagnement mensuel de mise en oeuvre.",
        costLevel: CostLevel.LOW,
        riskLevel: RiskLevel.LOW,
        score: 91,
        status: OpportunityStatus.SELECTED
      },
      {
        trendId: trend.id,
        title: "Copilote administratif pour thérapeutes",
        slug: "copilote-administratif-therapeutes",
        type: OpportunityType.THERAPIST_SOLUTION,
        description:
          "Assistant prive pour structurer notes, preparation de seance et communications non medicales.",
        targetCustomer: "Therapeutes independants",
        valueProposition:
          "Gagner du temps administratif tout en gardant une posture humaine, prudente et confidentielle.",
        firstExperiment: "Prototype avec 5 praticiens pilotes et donnees fictives.",
        revenueHypothesis: "Abonnement mensuel avec onboarding et formation.",
        costLevel: CostLevel.MEDIUM,
        riskLevel: RiskLevel.MEDIUM,
        score: 84,
        status: OpportunityStatus.IDEA
      }
    ]
  });

  await prisma.weeklyReport.create({
    data: {
      title: "Rapport Cosmo Horizon - semaine pilote",
      weekStart: new Date("2026-05-04T00:00:00.000Z"),
      weekEnd: new Date("2026-05-09T00:00:00.000Z"),
      status: ReportStatus.DRAFT,
      highlights: { items: 1, trends: 1, opportunities: 2 },
      markdown: `# Rapport Cosmo Horizon - semaine pilote

## Synthese executive
Spectra detecte une acceleration des agents IA verticaux pour petites equipes.

## Opportunites
- Audit Agent IA pour PME
- Copilote administratif pour therapeutes

## Action recommandee
Lancer un prototype d'audit en 5 jours avec un client pilote.`
    }
  });

  await prisma.appSetting.create({
    data: {
      key: "cosmo_positioning",
      value: "Agents IA utiles, prototypes futuristes et formations accessibles."
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
