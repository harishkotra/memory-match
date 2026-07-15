import { validateCardDeck } from "./game-utils";
import type { CardData, Difficulty, GameData, HintRequest, HintResponse } from "./types";
import { DIFFICULTY_CONFIG } from "./types";
import {
  JSON_SYSTEM_PROMPT,
  getImageModelList,
  getTextModelList,
} from "./openrouter-models";

const OPENROUTER_BASE = "https://openrouter.ai/api/v1";
const REQUEST_TIMEOUT_MS = 90_000;

function getApiKey(): string {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) {
    throw new Error(
      "OPENROUTER_API_KEY is not configured. Add it to .env.local"
    );
  }
  return key;
}

interface OpenRouterMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

async function chatCompletion(
  messages: OpenRouterMessage[],
  options?: {
    temperature?: number;
    maxTokens?: number;
    model?: string;
  }
): Promise<string> {
  const modelsToTry = options?.model ? [options.model] : getTextModelList();
  let lastError: Error | null = null;

  const enrichedMessages = messages.some((m) => m.role === "system")
    ? messages
    : [{ role: "system" as const, content: JSON_SYSTEM_PROMPT }, ...messages];

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
        const baseTokens = options?.maxTokens ?? 4096;
        const maxTokens = Math.max(baseTokens + attempt * 400, 1000);

        const response = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getApiKey()}`,
            "Content-Type": "application/json",
            "HTTP-Referer":
              process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
            "X-Title": "AI Memory Match",
          },
          body: JSON.stringify({
            model,
            messages: enrichedMessages,
            temperature: options?.temperature ?? 0.85,
            max_tokens: maxTokens,
            response_format: { type: "json_object" },
          }),
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!response.ok) {
          const errorText = await response.text();
          lastError = new Error(
            `OpenRouter error (${response.status}) on ${model}: ${errorText.slice(0, 200)}`
          );
          break;
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;

        if (!content || !content.trim()) {
          lastError = new Error(`Empty response from ${model}`);
          continue;
        }

        return content;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          lastError = new Error(`Request timed out for ${model}`);
        } else {
          lastError =
            error instanceof Error
              ? error
              : new Error("OpenRouter request failed");
        }
      }
    }
  }

  throw (
    lastError ??
    new Error(
      "All free models failed. Check openrouter.ai/collections/free-models for availability."
    )
  );
}

function parseJson<T>(raw: string): T {
  const cleaned = raw
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]) as T;
      } catch {
        // try repairing truncated JSON
        const repaired = repairTruncatedJson(match[0]);
        if (repaired) return JSON.parse(repaired) as T;
      }
    }
    throw new Error("Failed to parse AI response as JSON");
  }
}

function repairTruncatedJson(json: string): string | null {
  let attempt = json;
  for (let i = 0; i < 6; i++) {
    try {
      JSON.parse(attempt);
      return attempt;
    } catch {
      attempt = attempt.replace(/,?\s*[^,}\]]*$/, "");
      if (!attempt.endsWith("}")) attempt += "}";
    }
  }
  return null;
}

interface RawGameMetadata {
  themeName: string;
  backgroundPrompt: string;
  hintPool: string[];
  backDesign?: {
    pattern: string;
    accentColor: string;
  };
}

interface RawCardBatch {
  cards: Array<{
    id: string;
    pairId: string;
    imagePrompt: string;
    emoji?: string;
    label?: string;
    gradient?: string;
  }>;
  hintPool?: string[];
}

const GRADIENT_POOL = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
  "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
  "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
];

function enrichCard(
  card: RawCardBatch["cards"][0],
  index: number
): CardData {
  return {
    id: String(card.id ?? index + 1),
    pairId: String(card.pairId),
    imagePrompt: card.imagePrompt,
    emoji: card.emoji ?? "✨",
    label: card.label ?? card.imagePrompt.slice(0, 20),
    gradient: card.gradient ?? GRADIENT_POOL[index % GRADIENT_POOL.length],
  };
}

async function runWithConcurrency<T>(
  tasks: Promise<T>[],
  limit: number
): Promise<T[]> {
  const results: T[] = new Array(tasks.length);
  let index = 0;

  async function worker() {
    while (index < tasks.length) {
      const current = index++;
      results[current] = await tasks[current];
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, tasks.length) }, () => worker())
  );
  return results;
}

function splitPairs(totalPairs: number, chunkSize = 4): number[] {
  const chunks: number[] = [];
  let remaining = totalPairs;
  while (remaining > 0) {
    chunks.push(Math.min(chunkSize, remaining));
    remaining -= chunkSize;
  }
  return chunks;
}

const PAIR_LABELS = "abcdefghijklmnopqrstuvwxyz".split("");

async function generateMetadata(themeInput: string): Promise<RawGameMetadata> {
  const raw = await chatCompletion(
    [
      {
        role: "system",
        content: `${JSON_SYSTEM_PROMPT} Keep strings short.`,
      },
      {
        role: "user",
        content: `Theme: "${themeInput}"
Return JSON:
{"themeName":"title","backgroundPrompt":"short scene","hintPool":["hint1","hint2","hint3","hint4","hint5"],"backDesign":{"pattern":"pattern name","accentColor":"#8b5cf6"}}`,
      },
    ],
    { temperature: 0.9, maxTokens: 1000 }
  );

  const parsed = parseJson<RawGameMetadata>(raw);
  return {
    themeName: parsed.themeName ?? themeInput,
    backgroundPrompt:
      parsed.backgroundPrompt ?? `ethereal ${themeInput} atmosphere`,
    hintPool: parsed.hintPool ?? [],
    backDesign: parsed.backDesign ?? {
      pattern: "holographic grid",
      accentColor: "#8b5cf6",
    },
  };
}

async function generateCardBatch(
  themeInput: string,
  batchIndex: number,
  pairCount: number,
  startPairIndex: number
): Promise<RawCardBatch> {
  const pairIds = Array.from({ length: pairCount }, (_, i) =>
    PAIR_LABELS[startPairIndex + i] ?? `p${startPairIndex + i}`
  );

  const raw = await chatCompletion(
    [
      {
        role: "system",
        content: `${JSON_SYSTEM_PROMPT} imagePrompt max 6 words. label max 2 words. Use provided pairIds exactly.`,
      },
      {
        role: "user",
        content: `Theme: "${themeInput}"
Create ${pairCount} unique pairs (${pairCount * 2} cards) using pairIds: ${pairIds.join(", ")}
Each pair: same pairId on exactly 2 cards, unique emoji+label per pair, similar-but-distinct imagePrompts.
You MUST return exactly ${pairCount * 2} cards total.
Return: {"cards":[{"id":"1","pairId":"a","imagePrompt":"short","emoji":"🐱","label":"Name","gradient":"linear-gradient(135deg,#a,#b)"}]}`,
      },
    ],
    { temperature: 0.9, maxTokens: pairCount * 500 + 600 }
  );

  return parseJson<RawCardBatch>(raw);
}

export async function generateGameData(
  themeInput: string,
  difficulty: Difficulty
): Promise<GameData> {
  const config = DIFFICULTY_CONFIG[difficulty];
  const pairChunks = splitPairs(config.pairs, 4);

  const batchPromises = pairChunks.map((count, batchIndex) => {
    const startPairIndex = pairChunks
      .slice(0, batchIndex)
      .reduce((sum, c) => sum + c, 0);
    return generateCardBatch(themeInput, batchIndex, count, startPairIndex);
  });

  const metadata = await generateMetadata(themeInput);
  const batchResults = await runWithConcurrency(batchPromises, 2);

  const allCards = batchResults.flatMap((batch) => batch.cards ?? []);
  const extraHints = batchResults.flatMap((batch) => batch.hintPool ?? []);

  let cards = allCards.slice(0, config.cardCount).map(enrichCard);

  // Ensure each pair shares a gradient so matches look cohesive
  const gradientByPair = new Map<string, string>();
  cards = cards.map((card, index) => {
    if (!gradientByPair.has(card.pairId)) {
      gradientByPair.set(
        card.pairId,
        card.gradient ?? GRADIENT_POOL[index % GRADIENT_POOL.length]
      );
    }
    return { ...card, gradient: gradientByPair.get(card.pairId)! };
  });

  const validation = validateCardDeck(cards, config.cardCount);
  if (!validation.valid) {
    throw new Error(`Invalid card deck: ${validation.error}`);
  }
  const hintPool = [
    ...new Set([...metadata.hintPool, ...extraHints]),
  ].slice(0, 8);

  return {
    themeName: metadata.themeName,
    backgroundPrompt: metadata.backgroundPrompt,
    cardCount: config.cardCount,
    cards,
    hintPool,
    backDesign: metadata.backDesign ?? {
      pattern: "holographic grid",
      accentColor: "#8b5cf6",
    },
  };
}

async function generateCardImage(
  imagePrompt: string,
  themeName: string
): Promise<string | null> {
  for (const imageModel of getImageModelList()) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45_000);

      const isSeedream = imageModel.includes("seedream");
      const body = isSeedream
        ? {
            model: imageModel,
            messages: [
              {
                role: "user",
                content: `Memory match card illustration. Theme: ${themeName}. ${imagePrompt}. Vibrant, centered subject, clean background, square composition.`,
              },
            ],
            modalities: ["image", "text"],
          }
        : {
            model: imageModel,
            messages: [
              {
                role: "user",
                content: `Generate a square memory card illustration: ${imagePrompt}. Theme: ${themeName}. Style: vibrant game card art.`,
              },
            ],
            modalities: ["image", "text"],
          };

      const response = await fetch(`${OPENROUTER_BASE}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getApiKey()}`,
          "Content-Type": "application/json",
          "HTTP-Referer":
            process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
          "X-Title": "AI Memory Match",
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) continue;

      const data = await response.json();
      const message = data.choices?.[0]?.message;

      if (message?.images?.[0]?.image_url?.url) {
        return message.images[0].image_url.url as string;
      }

      if (
        typeof message?.content === "string" &&
        message.content.startsWith("data:image")
      ) {
        return message.content;
      }
    } catch {
      continue;
    }
  }

  return null;
}

export async function enrichGameWithImages(
  game: GameData,
  enableImageGen: boolean
): Promise<GameData> {
  if (!enableImageGen) return game;

  const enrichedCards = await Promise.all(
    game.cards.map(async (card) => {
      const imageUrl = await generateCardImage(
        card.imagePrompt,
        game.themeName
      );
      return imageUrl ? { ...card, imageUrl } : card;
    })
  );

  return { ...game, cards: enrichedCards };
}

export async function generateContextualHint(
  request: HintRequest
): Promise<HintResponse> {
  const systemPrompt = `${JSON_SYSTEM_PROMPT}
Give ONE short, clever hint (max 20 words) without revealing exact card positions or pair names directly.
Return: {"hint": "your hint here"}`;

  const userPrompt = `Theme: ${request.themeName}
Matched pairs: ${request.matchedPairIds.length}
Unmatched cards remaining: ${request.unmatchedCount}
Moves: ${request.moves}, Misses: ${request.misses}
Known flipped cards: ${JSON.stringify(request.flippedCards)}
Previous hints used: ${JSON.stringify(request.hintPool.slice(0, 3))}`;

  try {
    const raw = await chatCompletion(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      { temperature: 0.7, maxTokens: 200 }
    );

    const parsed = parseJson<{ hint: string }>(raw);
    if (parsed.hint) {
      return { hint: parsed.hint, source: "ai" };
    }
  } catch {
    // fall through to pool
  }

  const poolHint =
    request.hintPool[Math.floor(Math.random() * request.hintPool.length)] ??
    "Focus on cards with similar visual themes.";

  return { hint: poolHint, source: "pool" };
}