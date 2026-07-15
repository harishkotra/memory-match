import { NextRequest, NextResponse } from "next/server";
import { getHint } from "@/actions/get-hint";
import type { HintRequest } from "@/lib/types";

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as HintRequest;
    const hint = await getHint(body);
    return NextResponse.json(hint);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}