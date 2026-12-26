import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  getSystemHealth,
  type HealthState,
  type SystemHealth,
} from "@/lib/system-health";

function stateLabel(state: HealthState, readiness = false): string {
  if (state === "unknown") {
    return "Not verified";
  }

  if (state === "unavailable") {
    return readiness ? "Not ready" : "Unavailable";
  }

  return readiness ? "Ready" : "Healthy";
}

function StatusCard({
  title,
  state,
  detail,
  readiness = false,
}: {
  title: string;
  state: HealthState;
  detail: string;
  readiness?: boolean;
}) {
  const indicator =
    state === "healthy"
      ? "bg-emerald-400"
      : state === "unavailable"
        ? "bg-rose-400"
        : "bg-amber-400";
  const statusColor =
    state === "healthy"
      ? "text-emerald-300"
      : state === "unavailable"
        ? "text-rose-300"
        : "text-amber-300";

  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-sm font-medium text-slate-300">{title}</h2>
        <span
          aria-label={stateLabel(state, readiness)}
          className={`h-2.5 w-2.5 rounded-full ${indicator}`}
        />
      </div>
      <p className={`mt-5 text-2xl font-semibold ${statusColor}`}>
        {stateLabel(state, readiness)}
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
    </article>
  );
}

function StatusCards({ health }: { health: SystemHealth }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatusCard
          title="Backend API"
          state={health.api}
          detail="Verified through GET /health/live."
        />
        <StatusCard
          title="PostgreSQL"
          state={health.postgresql}
          detail="Verified through the backend readiness check."
        />
        <StatusCard
          title="Redis"
          state={health.redis}
          detail="Verified through the backend readiness check."
        />
        <StatusCard
          title="System readiness"
          state={health.readiness}
          readiness
          detail="Overall result from GET /health/ready."
        />
      </div>
      <div className="mt-6 flex flex-col gap-3 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Last checked{" "}
          <time dateTime={health.checkedAt}>
            {new Date(health.checkedAt).toLocaleString()}
          </time>
        </p>
        <Link
          className="w-fit rounded-lg border border-white/15 px-4 py-2 font-medium text-slate-200 transition hover:border-white/30 hover:bg-white/5"
          href="/status"
        >
          Refresh status
        </Link>
      </div>
    </>
  );
}

async function LiveStatus() {
  await connection();
  const health = await getSystemHealth();
  return <StatusCards health={health} />;
}

function LoadingStatus() {
  return (
    <div
      aria-live="polite"
      className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-sm text-slate-400"
    >
      Checking backend and dependency health…
    </div>
  );
}

export default function StatusPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-slate-100 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">
            AFIP · Development
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            System status
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-400">
            Verify the live connection to the backend and its required
            infrastructure. Health checks run on the server for each request.
          </p>
        </header>

        <Suspense fallback={<LoadingStatus />}>
          <LiveStatus />
        </Suspense>

        <p className="mt-10 text-xs leading-5 text-slate-500">
          This page is for development verification and does not replace the
          AFIP product homepage.
        </p>
      </div>
    </main>
  );
}
