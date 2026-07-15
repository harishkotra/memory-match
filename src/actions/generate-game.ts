"use server";

import {
  enrichGameWithImages,
  generateGameData,
} from "@/lib/openrouter";
import type { Difficulty, GameData } from "@/lib/types";

export interface GenerateGameResult {
  success: boolean;
  game?: GameData;
  error?: string;
}

export async function generateGame(
  themeInput: string,
  difficulty: Difficulty = "easy",
  enableImageGen: boolean = true
): Promise<GenerateGameResult> {
  if (!themeInput?.trim()) {
    return { success: false, error: "Please enter a theme" };
  }

  try {
    const game = await generateGameData(themeInput.trim(), difficulty);
    const enriched = await enrichGameWithImages(game, enableImageGen);
    return { success: true, game: enriched };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate game";
    return { success: false, error: message };
  }
}