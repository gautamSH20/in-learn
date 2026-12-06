import { beforeEach, describe, expect, it, vi } from "vitest";

// The provider keeps per-model cooldowns in module state, so reload it for each test.
const calls: string[] = [];
let behaviour: Record<string, () => string> = {};

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = {
      generateContent: async ({ model }: { model: string }) => {
        calls.push(model);
        const fn = behaviour[model];
        if (!fn) throw Object.assign(new Error("not found"), { status: 404 });
        return { text: fn() };
      },
    };
  },
}));

const daily = () => {
  throw Object.assign(
    new Error(
      '{"error":{"message":"Quota exceeded ... Generate content requests per day limit exceeded on Free Tier. Please retry in 15h17m31s.","status":"RESOURCE_EXHAUSTED"}}',
    ),
    { status: 429 },
  );
};
const overloaded = () => {
  throw Object.assign(new Error("high demand"), { status: 503 });
};

async function load() {
  vi.resetModules();
  process.env.GEMINI_API_KEY = "test";
  process.env.GEMINI_STRONG_MODELS = "a,b,c";
  const { createGeminiProvider } = await import("../lib/ai/gemini");
  const { AiQuotaError } = await import("../lib/ai/provider");
  return { provider: createGeminiProvider(), AiQuotaError };
}

beforeEach(() => {
  calls.length = 0;
  behaviour = {};
});

describe("gemini model fallback", () => {
  it("falls through to the next model when the first is out of daily quota", async () => {
    behaviour = { a: daily, b: () => '{"ok":true}' };
    const { provider } = await load();
    const text = await provider.generateJSONText({ tier: "strong", system: "s", prompt: "p" });
    expect(text).toBe('{"ok":true}');
    expect(calls).toEqual(["a", "b"]);
  });

  it("skips a model that is cooling down on later calls", async () => {
    behaviour = { a: daily, b: () => "{}" };
    const { provider } = await load();
    await provider.generateJSONText({ tier: "strong", system: "s", prompt: "p" });
    calls.length = 0;
    await provider.generateJSONText({ tier: "strong", system: "s", prompt: "p" });
    expect(calls).toEqual(["b"]);
  });

  it("falls through on a temporary overload", async () => {
    behaviour = { a: overloaded, b: () => "{}" };
    const { provider } = await load();
    await provider.generateJSONText({ tier: "strong", system: "s", prompt: "p" });
    expect(calls).toEqual(["a", "b"]);
  });

  it("throws AiQuotaError when every model is out of daily quota", async () => {
    behaviour = { a: daily, b: daily, c: daily };
    const { provider, AiQuotaError } = await load();
    await expect(
      provider.generateJSONText({ tier: "strong", system: "s", prompt: "p" }),
    ).rejects.toBeInstanceOf(AiQuotaError);
  });

  it("does not report a quota error when the failure is something else", async () => {
    behaviour = { a: overloaded, b: overloaded, c: overloaded };
    const { provider, AiQuotaError } = await load();
    const err = await provider
      .generateJSONText({ tier: "strong", system: "s", prompt: "p" })
      .catch((e) => e);
    expect(err).not.toBeInstanceOf(AiQuotaError);
  });
});
