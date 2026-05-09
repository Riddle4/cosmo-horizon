"use server";

import { SourceType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearAuthCookie, setAuthCookie } from "@/lib/auth";
import {
  analyzePendingContent,
  collectActiveSources,
  collectContentFromUrl,
  generateWeeklyReport,
  runAnalysis
} from "@/lib/services";
import { prisma } from "@/lib/prisma";

export async function loginAction(formData: FormData) {
  const submitted = String(formData.get("token") ?? "");
  const expected = process.env.APP_AUTH_TOKEN;
  if (!expected || submitted === expected) {
    await setAuthCookie(submitted || "dev");
    redirect("/dashboard");
  }
  redirect("/login?error=1");
}

export async function logoutAction() {
  await clearAuthCookie();
  redirect("/login");
}

export async function createSourceAction(formData: FormData) {
  await prisma.source.create({
    data: {
      name: String(formData.get("name") ?? ""),
      type: String(formData.get("type") ?? "URL") as SourceType,
      url: String(formData.get("url") ?? "") || null,
      description: String(formData.get("description") ?? "") || null,
      isActive: formData.get("isActive") === "on"
    }
  });
  revalidatePath("/sources");
}

export async function createManualItemAction(formData: FormData) {
  const item = await prisma.contentItem.create({
    data: {
      sourceId: String(formData.get("sourceId") ?? "") || null,
      title: String(formData.get("title") ?? ""),
      url: String(formData.get("url") ?? "") || null,
      rawContent: String(formData.get("rawContent") ?? ""),
      summary: String(formData.get("summary") ?? "") || null
    }
  });
  revalidatePath("/items");
  redirect(`/items/${item.id}`);
}

export async function collectUrlAction(formData: FormData) {
  const url = String(formData.get("url") ?? "");
  const sourceId = String(formData.get("sourceId") ?? "") || null;
  const item = await collectContentFromUrl({ url, sourceId });
  revalidatePath("/items");
  redirect(`/items/${item.id}`);
}

export async function collectActiveSourcesAction() {
  const result = await collectActiveSources();
  revalidatePath("/sources");
  revalidatePath("/items");
  redirect(
    `/items?collected=${result.collected}&skipped=${result.skipped}&failed=${result.failed}`
  );
}

export async function analyzeItemAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await runAnalysis(id);
  revalidatePath("/items");
  revalidatePath(`/items/${id}`);
  revalidatePath("/trends");
  revalidatePath("/opportunities");
}

export async function analyzePendingItemsAction() {
  const result = await analyzePendingContent();
  revalidatePath("/items");
  revalidatePath("/trends");
  revalidatePath("/opportunities");
  revalidatePath("/dashboard");

  if (result.analyzed > 0) {
    const report = await generateWeeklyReport();
    revalidatePath("/reports");
    redirect(
      `/reports/${report.id}?analyzed=${result.analyzed}&failed=${result.failed}&remaining=${result.remaining}`
    );
  }

  redirect(`/items?analyzed=${result.analyzed}&failed=${result.failed}&remaining=${result.remaining}`);
}

export async function generateReportAction() {
  const report = await generateWeeklyReport();
  revalidatePath("/reports");
  redirect(`/reports/${report.id}`);
}

export async function saveSettingAction(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  const value = String(formData.get("value") ?? "");
  await prisma.appSetting.upsert({
    where: { key },
    create: { key, value },
    update: { value }
  });
  revalidatePath("/settings");
}
