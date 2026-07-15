"use server";

import { generateContextualHint } from "@/lib/openrouter";
import type { HintRequest, HintResponse } from "@/lib/types";

export async function getHint(request: HintRequest): Promise<HintResponse> {
  try {
    return await generateContextualHint(request);
  } catch {
    const poolHint =
      request.hintPool[Math.floor(Math.random() * request.hintPool.length)] ??
      "Look for cards that share a visual motif.";
    return { hint: poolHint, source: "pool" };
  }
}