import type { Source } from "./schema";

/** One Tavily search. Returns only http(s) results with a title and URL. */
export async function searchWeb(query: string, maxResults = 8): Promise<Source[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) {
    throw new Error("TAVILY_API_KEY is not set. Add it to .env.local.");
  }

  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      query,
      max_results: maxResults,
      search_depth: "basic",
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    throw new Error(`Search failed (${res.status})`);
  }

  const data = (await res.json()) as {
    results?: { title?: string; url?: string; content?: string }[];
  };

  const seen = new Set<string>();
  const out: Source[] = [];
  for (const r of data.results ?? []) {
    if (!r.url || !/^https?:\/\//i.test(r.url) || seen.has(r.url)) continue;
    seen.add(r.url);
    out.push({
      title: (r.title ?? r.url).slice(0, 200),
      url: r.url,
      snippet: (r.content ?? "").slice(0, 400),
    });
  }
  return out;
}

const QUERY_BY_LEVEL: Record<number, (topic: string) => string> = {
  0: (t) => `${t} for beginners getting started guide tutorial`,
  1: (t) => `${t} intermediate guide projects best practices`,
  10: (t) => `${t} advanced in-depth expert resources latest developments`,
};

export function searchForLevel(topic: string, level: 0 | 1 | 10) {
  return searchWeb(QUERY_BY_LEVEL[level](topic));
}
