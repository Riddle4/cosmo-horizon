export async function collectUrl(url: string) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "CosmoHorizon/0.1 (+https://cosmo.local)"
    },
    next: { revalidate: 0 }
  });

  if (!response.ok) {
    throw new Error(`Collecte impossible: HTTP ${response.status}`);
  }

  const html = await response.text();
  const title =
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim() ??
    new URL(url).hostname;
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    title,
    rawContent: text.slice(0, 40000)
  };
}
