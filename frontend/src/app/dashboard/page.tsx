import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { Suspense } from "react";
import Mark from "@/components/mark";
import { AuthLoading } from "@/components/auth/auth-page-shell";
import { RouteAccessGate } from "@/components/auth/route-access-gate";
import { authenticatedApiGet, ApiError, type AuthenticatedIdentityResponse } from "@/lib/api-client";

async function ProtectedDashboard() {
  const clerk = await auth();
  await auth.protect();
  let backend = "unavailable";
  let matches = "unknown";
  try {
    const identity = await authenticatedApiGet<AuthenticatedIdentityResponse>("/api/v1/auth/me");
    backend = "authenticated";
    matches = identity.user_id === clerk.userId ? "matches" : "does not match";
  } catch (error) {
    backend = error instanceof ApiError && error.status === 401 ? "rejected (401)" : error instanceof ApiError && error.status === 503 ? "unavailable (503)" : error instanceof ApiError && error.kind === "timeout" ? "timed out" : error instanceof ApiError && error.kind === "network" ? "network error" : "unavailable";
  }

  return (
    <section className="auth-dashboard-card">
      <span className="auth-dashboard-kicker">AUTHENTICATION CHECK</span>
      <h1>You’re signed in.</h1>
      <p>
        The backend authentication endpoint checked this Clerk session. No financial features are enabled here.
      </p>
      <div className="auth-dashboard-state">
        <span><i /> Clerk session: {clerk.userId ? "active" : "missing"}</span>
        <span>FastAPI: {backend}</span>
        <span>Verified identity: {matches}</span>
      </div>
      <Link className="auth-dashboard-link" href="/">
        Return to the public AFIP demo <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}

export default function DashboardPage() {
  return (
    <main className="auth-page auth-dashboard-page">
      <header className="auth-topbar">
        <Mark href="/" />
        <Link className="auth-home-link" href="/">Public demo <span aria-hidden="true">↗</span></Link>
      </header>
      <div className="auth-dashboard-content">
        <Suspense fallback={<AuthLoading label="Verifying your AFIP session…" />}>
          <RouteAccessGate route="dashboard"><ProtectedDashboard /></RouteAccessGate>
        </Suspense>
      </div>
      <footer className="auth-footer">
        <span>AFIP · AUTHENTICATED PLACEHOLDER</span>
        <span>This page verifies access and contains no financial features</span>
      </footer>
    </main>
  );
}
