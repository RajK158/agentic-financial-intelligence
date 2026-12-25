import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { RouteAccessGate } from "@/components/auth/route-access-gate";
import { Suspense } from "react";
import { AuthLoading } from "@/components/auth/auth-page-shell";

export const metadata: Metadata = {
  title: "Open your workspace | AFIP",
  description: "Choose how you want to begin with your AFIP workspace.",
};

async function ProtectedOnboardingPage() {
  await auth.protect();
  return <RouteAccessGate route="onboarding"><OnboardingFlow /></RouteAccessGate>;
}

export default function OnboardingPage() {
  return <Suspense fallback={<AuthLoading label="Preparing your AFIP workspace…" />}><ProtectedOnboardingPage /></Suspense>;
}
