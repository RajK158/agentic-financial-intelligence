"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { OnboardingPreference } from "@/lib/api-client";

type SessionSnapshot = { preference: OnboardingPreference | null; completed: boolean };
const OnboardingSessionContext = createContext<SessionSnapshot | null>(null);

export function useOnboardingSession(): SessionSnapshot {
  const value = useContext(OnboardingSessionContext);
  if (!value) throw new Error("Onboarding route state is unavailable.");
  return value;
}

export function RouteAccessGate({ route, children }: { route: "onboarding" | "dashboard"; children: ReactNode }) {
  const router = useRouter();
  const started = useRef(false);
  const [snapshot, setSnapshot] = useState<SessionSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  const resolve = useCallback(async () => {
    setChecking(true);
    setError(null);
    try {
      const response = await fetch("/api/session/resolve", { method: "POST", cache: "no-store" });
      const body = await response.json() as { completed?: boolean; preference?: OnboardingPreference | null; destination?: string; error?: string };
      if (!response.ok || typeof body.completed !== "boolean" || !body.destination) {
        throw new Error(body.error || "AFIP could not verify your workspace. Try again.");
      }
      const next = { completed: body.completed, preference: body.preference ?? null };
      setSnapshot(next);
      const shouldBeOnboarding = body.destination === "/onboarding";
      if ((route === "onboarding") !== shouldBeOnboarding) {
        router.replace(body.destination);
        return;
      }
      setChecking(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "AFIP could not verify your workspace. Try again.");
      setChecking(false);
    }
  }, [route, router]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void resolve();
  }, [resolve]);

  if (checking) {
    return <div className="route-gate-state" role="status" aria-live="polite"><span className="route-gate-spinner" aria-hidden="true" />Checking your AFIP workspace…</div>;
  }
  if (error) {
    return <section className="route-gate-state route-gate-error" role="alert"><p>{error}</p><button type="button" onClick={() => void resolve()}>Retry</button></section>;
  }
  if (!snapshot || (route === "dashboard" && !snapshot.completed) || (route === "onboarding" && snapshot.completed)) return null;

  return (
    <OnboardingSessionContext.Provider value={snapshot}>
      {route === "dashboard" && (
        <div className="workspace-mode-status" aria-label="Workspace mode">
          {snapshot.preference === "explore_demo" ? "DEMO WORKSPACE · SYNTHETIC PREVIEW" : "PERSONAL WORKSPACE · EMPTY"}
        </div>
      )}
      {children}
    </OnboardingSessionContext.Provider>
  );
}
