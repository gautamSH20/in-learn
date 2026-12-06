import { GoogleGenAI } from "@google/genai";
import { AiQuotaError } from "./provider";
import type { AiProvider, ModelTier } from "./provider";

// Free-tier limits are per model (and tiny: ~20 requests/day), so each tier has an
// ordered chain of models. When one is out of quota or overloaded we move to the next.
// Model names change over time; override with comma-separated env vars.
const list = (env: string | undefined, fallback: string[]) =>
  env ? env.split(",").map((s) => s.trim()).filter(Boolean) : fallback;

const CHAINS: Record<ModelTier, string[]> = {
  fast: list(process.env.GEMINI_FAST_MODELS, [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemma-4-26b-a4b-it",
  ]),
  strong: list(process.env.GEMINI_STRONG_MODELS, [
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemma-4-26b-a4b-it",
    "gemini-3.1-flash-lite",
  ]),
};

const REQUEST_TIMEOUT_MS = 75_000;
const DAILY_COOLDOWN_MS = 60 * 60 * 1000;
const DEFAULT_MINUTE_COOLDOWN_MS = 30_000;
const MAX_WAIT_MS = 45_000;

/** Models that recently ran out of quota, and when to try them again. */
const cooldownUntil = new Map<string, number>();

type Failure = { kind: "daily" | "minute" | "other"; delayMs: number };

function classify(err: unknown): Failure {
  const text = err instanceof Error ? err.message : String(err);
  const status = (err as { status?: number })?.status;
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(text)) {
    if (/PerDay|per day/i.test(text)) return { kind: "daily", delayMs: DAILY_COOLDOWN_MS };
    const m = text.match(/retry in ([\d.]+)s/i) ?? text.match(/"retryDelay":\s*"([\d.]+)s"/);
    const seconds = m ? Number(m[1]) : NaN;
    return {
      kind: "minute",
      delayMs: Number.isFinite(seconds) ? Math.ceil(seconds * 1000) + 500 : DEFAULT_MINUTE_COOLDOWN_MS,
    };
  }
  return { kind: "other", delayMs: 0 };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function createGeminiProvider(): AiProvider {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set. Add it to .env.local.");
  }
  const ai = new GoogleGenAI({ apiKey });

  async function callModel(model: string, system: string, prompt: string): Promise<string> {
    const res = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: system,
        // Gemma models do not support JSON mode; the prompt asks for JSON and we parse it.
        ...(model.startsWith("gemma") ? {} : { responseMimeType: "application/json" }),
        temperature: 0.6,
        httpOptions: { timeout: REQUEST_TIMEOUT_MS },
      },
    });
    if (!res.text) throw new Error("Empty response from model");
    return res.text;
  }

  return {
    async generateJSONText({ tier, system, prompt }) {
      const chain = CHAINS[tier];
      let lastError: unknown;

      // Two rounds: if every model is only rate-limited for a few seconds, wait and retry.
      for (let round = 0; round < 2; round++) {
        let onlyQuota = true;
        for (const model of chain) {
          if ((cooldownUntil.get(model) ?? 0) > Date.now()) continue;
          try {
            return await callModel(model, system, prompt);
          } catch (err) {
            lastError = err;
            const f = classify(err);
            if (f.kind === "other") {
              onlyQuota = false;
              console.warn(`Model ${model} failed, trying next:`, (err as Error).message?.slice(0, 160));
            } else {
              cooldownUntil.set(model, Date.now() + f.delayMs);
              console.warn(`Model ${model} out of ${f.kind} quota, trying next`);
            }
          }
        }
        if (!onlyQuota) break;

        // All models quota-limited: wait if the soonest one frees up shortly.
        const soonest = Math.min(...chain.map((m) => cooldownUntil.get(m) ?? 0)) - Date.now();
        if (round === 0 && soonest > 0 && soonest <= MAX_WAIT_MS) {
          await sleep(soonest);
          continue;
        }
        throw new AiQuotaError();
      }
      throw lastError instanceof Error ? lastError : new Error("All models failed");
    },
  };
}
