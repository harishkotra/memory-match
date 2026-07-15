/**
 * Free models from OpenRouter's curated collection (July 2026):
 * https://openrouter.ai/collections/free-models
 *
 * Ordered by collection ranking. Text-only models suitable for JSON game generation.
 * Embedding/rerank/VL-only models are excluded from the text list.
 */
export const FREE_TEXT_MODELS = [
  "tencent/hy3:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "poolside/laguna-m.1:free",
  "nvidia/nemotron-3-super-120b-a12b:free",
  "cohere/north-mini-code:free",
  "poolside/laguna-xs-2.1:free",
  "nvidia/nemotron-3-nano-30b-a3b:free",
  "openai/gpt-oss-20b:free",
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-nano-9b-v2:free",
  "google/gemma-4-26b-a4b-it:free",
  "openrouter/free",
] as const;

/**
 * Image-capable models from the free collection.
 * Seedream 4.5 is listed in the collection but billed per image ($0.04).
 * Gemma 4 VL models accept images as input; Seedream generates images.
 */
export const FREE_IMAGE_MODELS = [
  "bytedance-seed/seedream-4.5",
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-nano-12b-v2-vl:free",
] as const;

export const JSON_SYSTEM_PROMPT =
  "You are a game content generator. Return ONLY valid JSON. No markdown, no code fences, no reasoning traces, no chain-of-thought. Start your response with {";

export function getTextModelList(): string[] {
  const override = process.env.OPENROUTER_TEXT_MODEL;
  if (override) {
    return [override, ...FREE_TEXT_MODELS.filter((m) => m !== override)];
  }
  return [...FREE_TEXT_MODELS];
}

export function getImageModelList(): string[] {
  const override = process.env.OPENROUTER_IMAGE_MODEL;
  if (override) {
    return [override, ...FREE_IMAGE_MODELS.filter((m) => m !== override)];
  }
  return [...FREE_IMAGE_MODELS];
}