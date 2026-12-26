import { Suspense, type ReactNode } from "react";
import { auth } from "@clerk/nextjs/server";
import { AuthLoading } from "@/components/auth/auth-page-shell";
import { RouteAccessGate } from "@/components/auth/route-access-gate";
import { AppShell } from "@/components/workspace/app-shell";
import { WorkspaceProvider } from "@/components/workspace/workspace-provider";

async function ProtectedWorkspaceLayout({ children }: { children: ReactNode }) {
  await auth.protect();
  return (
    <RouteAccessGate route="workspace">
      <WorkspaceProvider><AppShell>{children}</AppShell></WorkspaceProvider>
    </RouteAccessGate>
  );
}

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<AuthLoading label="Preparing your AFIP workspace…" />}><ProtectedWorkspaceLayout>{children}</ProtectedWorkspaceLayout></Suspense>;
}
