import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { Suspense } from "react";
import Mark from "@/components/mark";
import { AuthLoading } from "@/components/auth/auth-page-shell";

async function ProtectedDashboard() {
  await auth.protect();

  return (
    <section className="auth-dashboard-card">
      <span className="auth-dashboard-kicker">AUTHENTICATION VERIFIED</span>
      <h1>You’re signed in.</h1>
      <p>
        This protected page confirms the AFIP Clerk session is active. The financial dashboard will be added in a later phase.
      </p>
      <div className="auth-dashboard-state">
        <span><i /> Clerk session active</span>
        <span>AFIP workspace · development</span>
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
          <ProtectedDashboard />
        </Suspense>
      </div>
      <footer className="auth-footer">
        <span>AFIP · AUTHENTICATED PLACEHOLDER</span>
        <span>This page verifies access and contains no financial features</span>
      </footer>
    </main>
  );
}
