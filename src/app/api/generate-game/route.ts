import { NextRequest, NextResponse } from "next/server";
import { generateGame } from "@/actions/generate-game";
import type { Difficulty } from "@/lib/types";

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { theme, difficulty, enableImageGen } = body as {
      theme: string;
      difficulty?: Difficulty;
      enableImageGen?: boolean;
    };

    const result = await generateGame(
      theme,
      difficulty ?? "easy",
      enableImageGen ?? false
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ game: result.game });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}