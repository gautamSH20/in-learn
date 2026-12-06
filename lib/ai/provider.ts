import type { ZodType } from "zod";

/** "fast" is used for the quiz, "strong" for the course itself. */
export type ModelTier = "fast" | "strong";

/** Every available model is out of free-tier quota (or cooling down from it). */
export class AiQuotaError extends Error {
  constructor(message = "AI quota exhausted") {
    super(message);
    this.name = "AiQuotaError";
  }
}

export const QUOTA_MESSAGE =
  "IN-LEARN's free AI quota is used up for now. Please try again later (the daily limit resets within a day).";

export interface AiProvider {
  /** Returns the model's raw JSON text for the given prompt. */
  generateJSONText(opts: {
    tier: ModelTier;
    system: string;
    prompt: string;
  }): Promise<string>;
}

/** Parses model output, tolerating code fences, surrounding prose and trailing commas. */
export function parseJSON(text: string): unknown {
  let cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) cleaned = cleaned.slice(start, end + 1);
    // Trailing commas before a closing bracket are the most common model mistake.
    cleaned = cleaned.replace(/,(\s*[}\]])/g, "$1");
    return JSON.parse(cleaned);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Reads Google's "retry in 23s" hint from a rate-limit error; falls back to a short wait. */
function retryDelayMs(err: unknown): number {
  const text = err instanceof Error ? err.message : String(err);
  const m = text.match(/retry in ([\d.]+)s/i) ?? text.match(/"retryDelay":"([\d.]+)s"/);
  const seconds = m ? Number(m[1]) : NaN;
  if (!Number.isFinite(seconds)) return 1500;
  return Math.min(Math.ceil(seconds * 1000) + 1000, 45_000);
}

/**
 * Calls the provider, parses and validates the JSON, and retries once on any
 * failure (rate limit, timeout, bad JSON, schema mismatch or failed `check`).
 */
export async function generateValidated<T>(
  provider: AiProvider,
  opts: {
    tier: ModelTier;
    system: string;
    prompt: string;
    schema: ZodType<T>;
    /** Extra semantic checks; throw to reject the output and trigger the retry. */
    check?: (value: T) => void;
  },
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const text = await provider.generateJSONText(opts);
      const value = opts.schema.parse(parseJSON(text));
      opts.check?.(value);
      return value;
    } catch (err) {
      // Retrying cannot help when the quota is gone.
      if (err instanceof AiQuotaError) throw err;
      lastError = err;
      if (attempt === 0) await sleep(retryDelayMs(err));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("AI generation failed");
}
