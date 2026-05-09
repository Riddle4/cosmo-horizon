import { CostLevel, OpportunityType, RiskLevel } from "@prisma/client";
import { getOpenAI, openAIModel } from "@/lib/openai";

export type StructuredAnalysis = {
  summary: string;
  keySignals: string[];
  technologies: string[];
  maturityScore: number;
  impactScore: number;
  uncertainty: string;
  cosmoFit: string;
  trends: Array<{
    title: string;
    description: string;
    confidence: number;
    impact: number;
    horizon: string;
    signals: string[];
  }>;
  opportunities: Array<{
    title: string;
    type: OpportunityType;
    description: string;
    targetCustomer: string;
    valueProposition: string;
    firstExperiment: string;
    revenueHypothesis: string;
    costLevel: CostLevel;
    riskLevel: RiskLevel;
    score: number;
  }>;
};

const fallbackTypes = Object.values(OpportunityType).join(", ");

export async function analyzeContentWithAI(input: {
  title: string;
  rawContent: string;
  url?: string | null;
}) {
  const client = getOpenAI();
  const response = await client.responses.create({
    model: openAIModel,
    input: [
      {
        role: "system",
        content:
          "Tu es Spectra, l'agent d'analyse de Cosmo Horizon. Analyse des contenus technologiques récents pour Cosmo et retourne uniquement un JSON valide."
      },
      {
        role: "user",
        content: `Analyse ce contenu pour Cosmo.\n\nContexte Cosmo: agents IA, outils PME, solutions thérapeutes, expériences magiques augmentées, produits éducatifs, prototypes futuristes, audits IA, formations IA, expériences interactives, projets B2C et B2B.\n\nContraintes JSON:\n- opportunity.type doit être une des valeurs: ${fallbackTypes}\n- costLevel et riskLevel: LOW, MEDIUM ou HIGH\n- scores de 0 à 100\n\nTitre: ${input.title}\nURL: ${input.url ?? "n/a"}\nContenu:\n${input.rawContent.slice(0, 12000)}`
      }
    ],
    text: {
      format: {
        type: "json_schema",
        name: "cosmo_analysis",
        schema: {
          type: "object",
          additionalProperties: false,
          required: [
            "summary",
            "keySignals",
            "technologies",
            "maturityScore",
            "impactScore",
            "uncertainty",
            "cosmoFit",
            "trends",
            "opportunities"
          ],
          properties: {
            summary: { type: "string" },
            keySignals: { type: "array", items: { type: "string" } },
            technologies: { type: "array", items: { type: "string" } },
            maturityScore: { type: "integer", minimum: 0, maximum: 100 },
            impactScore: { type: "integer", minimum: 0, maximum: 100 },
            uncertainty: { type: "string" },
            cosmoFit: { type: "string" },
            trends: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                required: ["title", "description", "confidence", "impact", "horizon", "signals"],
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  confidence: { type: "integer", minimum: 0, maximum: 100 },
                  impact: { type: "integer", minimum: 0, maximum: 100 },
                  horizon: { type: "string" },
                  signals: { type: "array", items: { type: "string" } }
                }
              }
            },
            opportunities: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                required: [
                  "title",
                  "type",
                  "description",
                  "targetCustomer",
                  "valueProposition",
                  "firstExperiment",
                  "revenueHypothesis",
                  "costLevel",
                  "riskLevel",
                  "score"
                ],
                properties: {
                  title: { type: "string" },
                  type: { type: "string", enum: Object.values(OpportunityType) },
                  description: { type: "string" },
                  targetCustomer: { type: "string" },
                  valueProposition: { type: "string" },
                  firstExperiment: { type: "string" },
                  revenueHypothesis: { type: "string" },
                  costLevel: { type: "string", enum: Object.values(CostLevel) },
                  riskLevel: { type: "string", enum: Object.values(RiskLevel) },
                  score: { type: "integer", minimum: 0, maximum: 100 }
                }
              }
            }
          }
        },
        strict: true
      }
    }
  });

  return JSON.parse(response.output_text) as StructuredAnalysis;
}
