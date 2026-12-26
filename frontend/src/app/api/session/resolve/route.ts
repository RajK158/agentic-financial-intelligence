import { NextResponse } from "next/server";
import { ApiError, authenticatedApiGet, authenticatedApiPost, type OnboardingStateResponse } from "@/lib/api-client";

export async function POST() {
  try {
    await authenticatedApiPost<{ id: string }>("/api/v1/users/me/bootstrap");
    const state = await authenticatedApiGet<OnboardingStateResponse>("/api/v1/users/me/onboarding");
    const workspace = state.completed
      ? await authenticatedApiGet<{ mode: "demo" | "personal" }>("/api/v1/users/me/workspace")
      : { mode: "personal" as const };
    return NextResponse.json({
      completed: state.completed,
      preference: state.preference,
      workspaceMode: workspace.mode,
      destination: state.completed ? "/dashboard" : "/onboarding",
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return NextResponse.json({ error: "Your session expired. Sign in again to continue." }, { status: 401 });
    }
    if (error instanceof ApiError && (error.status === 503 || error.status === 404)) {
      return NextResponse.json({ error: "AFIP could not load your workspace state. Try again shortly." }, { status: 503 });
    }
    if (error instanceof ApiError && error.kind === "timeout") {
      return NextResponse.json({ error: "The workspace check timed out. Try again." }, { status: 504 });
    }
    return NextResponse.json({ error: "AFIP could not reach the workspace service. Try again." }, { status: 502 });
  }
}
