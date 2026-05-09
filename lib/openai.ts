import OpenAI from "openai";

export function getOpenAI() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY est manquante.");
  }

  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

export const openAIModel = process.env.OPENAI_MODEL ?? "gpt-5-mini";
