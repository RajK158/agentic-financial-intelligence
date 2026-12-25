import { NextResponse } from "next/server";
import { ApiError, authenticatedApiPost } from "@/lib/api-client";

export async function POST() {
  try {
    await authenticatedApiPost<{ id: string }>("/api/v1/users/me/bootstrap");
    return NextResponse.json({ status: "provisioned" });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return NextResponse.json({ status: "authentication_failed" }, { status: 401 });
    }
    if (error instanceof ApiError && error.status === 503) {
      return NextResponse.json({ status: "database_unavailable" }, { status: 503 });
    }
    if (error instanceof ApiError && error.kind === "timeout") {
      return NextResponse.json({ status: "timed_out" }, { status: 504 });
    }
    if (error instanceof ApiError && error.kind === "network") {
      return NextResponse.json({ status: "network_error" }, { status: 502 });
    }
    return NextResponse.json({ status: "provisioning_failed" }, { status: 502 });
  }
}
