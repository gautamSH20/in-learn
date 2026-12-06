import type { ModuleDetailResponse, Resource, Source } from "./schema";

/**
 * Maps the model's source numbers to real search results. Anything that is not a
 * valid index into `sources` is dropped, so every resource URL comes from search.
 */
export function resolveResources(
  requested: ModuleDetailResponse["resources"],
  sources: Source[],
): Resource[] {
  const seen = new Set<number>();
  const out: Resource[] = [];
  for (const r of requested) {
    const source = sources[r.sourceId];
    if (!source || seen.has(r.sourceId)) continue;
    seen.add(r.sourceId);
    out.push({ title: source.title, url: source.url, use: r.use });
  }
  return out;
}
