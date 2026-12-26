import "server-only";
import { NextResponse } from "next/server";
import { ApiError } from "@/lib/api-client";

export function onboardingMutationError(
  error: unknown,
  fallback: string,
  conflictMessage = "Onboarding is already complete. Open your workspace to continue.",
) {
  if (error instanceof ApiError && error.status === 401) return NextResponse.json({ error: "Your session expired. Sign in again to continue." }, { status: 401 });
  if (error instanceof ApiError && error.status === 409) return NextResponse.json({ error: conflictMessage }, { status: 409 });
  if (error instanceof ApiError && error.status === 503) return NextResponse.json({ error: "The workspace service is temporarily unavailable. Try again." }, { status: 503 });
  if (error instanceof ApiError && error.kind === "timeout") return NextResponse.json({ error: "The request timed out. Try again." }, { status: 504 });
  return NextResponse.json({ error: fallback }, { status: 502 });
}
