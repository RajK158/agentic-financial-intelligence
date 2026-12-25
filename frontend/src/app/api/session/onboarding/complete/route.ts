import { NextResponse } from "next/server";
import { authenticatedApiPostJson, type OnboardingStateResponse, type OnboardingPreference } from "@/lib/api-client";
import { onboardingMutationError } from "@/lib/onboarding-route-errors";

const preferences = new Set<OnboardingPreference>(["connect_accounts", "import_statements", "explore_demo", "skip"]);

export async function POST(request: Request) {
  let body: { preference?: unknown };
  try { body = await request.json() as { preference?: unknown }; }
  catch { return NextResponse.json({ error: "Choose a valid onboarding option." }, { status: 400 }); }
  if (typeof body.preference !== "string" || !preferences.has(body.preference as OnboardingPreference)) {
    return NextResponse.json({ error: "Choose a valid onboarding option." }, { status: 400 });
  }
  try {
    const state = await authenticatedApiPostJson<OnboardingStateResponse>("/api/v1/users/me/onboarding/complete", { preference: body.preference });
    return NextResponse.json({ completed: state.completed, preference: state.preference });
  } catch (error) {
    return onboardingMutationError(error, "AFIP could not finish onboarding. Try again.");
  }
}
