import { NextResponse } from "next/server";
import { authenticatedApiPut } from "@/lib/api-client";
import { onboardingMutationError } from "@/lib/onboarding-route-errors";

export async function PUT(request: Request) {
  let body: { mode?: unknown };
  try { body = await request.json() as { mode?: unknown }; }
  catch { return NextResponse.json({ error: "Choose a valid workspace." }, { status: 400 }); }
  if (body.mode !== "demo" && body.mode !== "personal") {
    return NextResponse.json({ error: "Choose a valid workspace." }, { status: 400 });
  }
  try {
    const result = await authenticatedApiPut<{ mode: "demo" | "personal" }>("/api/v1/users/me/workspace", { mode: body.mode });
    return NextResponse.json({ mode: result.mode });
  } catch (error) {
    return onboardingMutationError(
      error,
      "AFIP could not switch workspaces. Your current workspace is unchanged.",
      "Complete onboarding before switching workspaces.",
    );
  }
}
