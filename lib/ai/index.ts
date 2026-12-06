import { createGeminiProvider } from "./gemini";
import type { AiProvider } from "./provider";

export { AiQuotaError, QUOTA_MESSAGE, generateValidated } from "./provider";
export type { AiProvider, ModelTier } from "./provider";

/** The single place the provider is chosen. Swap here to move to Claude or another model. */
export function getProvider(): AiProvider {
  return createGeminiProvider();
}
