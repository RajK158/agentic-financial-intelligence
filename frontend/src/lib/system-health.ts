import {
  ApiError,
  apiGet,
  type LiveHealthResponse,
  type ReadinessHealthResponse,
} from "@/lib/api-client";

export type HealthState = "healthy" | "unavailable" | "unknown";

export interface SystemHealth {
  api: HealthState;
  postgresql: HealthState;
  redis: HealthState;
  readiness: HealthState;
  checkedAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDependencyHealthResponse(
  value: unknown,
): value is ReadinessHealthResponse["dependencies"]["postgresql"] {
  return (
    isRecord(value) &&
    (value.status === "healthy" || value.status === "unavailable")
  );
}

function isLiveHealthResponse(value: unknown): value is LiveHealthResponse {
  return isRecord(value) && value.status === "healthy";
}

function isReadinessHealthResponse(
  value: unknown,
): value is ReadinessHealthResponse {
  if (!isRecord(value) || !isRecord(value.dependencies)) {
    return false;
  }

  return (
    (value.status === "ready" || value.status === "unavailable") &&
    isDependencyHealthResponse(value.dependencies.postgresql) &&
    isDependencyHealthResponse(value.dependencies.redis)
  );
}

function stateFromReadiness(
  response: ReadinessHealthResponse | undefined,
  dependency: "postgresql" | "redis",
): HealthState {
  if (!response) {
    return "unknown";
  }

  return response.dependencies[dependency].status === "healthy"
    ? "healthy"
    : "unavailable";
}

export async function getSystemHealth(): Promise<SystemHealth> {
  const [liveResult, readinessResult] = await Promise.allSettled([
    apiGet<LiveHealthResponse>("/health/live"),
    apiGet<ReadinessHealthResponse>("/health/ready"),
  ]);

  const api =
    liveResult.status === "fulfilled" &&
    isLiveHealthResponse(liveResult.value)
      ? "healthy"
      : "unavailable";

  let readinessResponse: ReadinessHealthResponse | undefined;
  let readiness: HealthState = "unavailable";

  if (readinessResult.status === "fulfilled") {
    if (isReadinessHealthResponse(readinessResult.value)) {
      readinessResponse = readinessResult.value;
      readiness =
        readinessResponse.status === "ready" ? "healthy" : "unavailable";
    }
  } else if (readinessResult.reason instanceof ApiError) {
    if (isReadinessHealthResponse(readinessResult.reason.body)) {
      readinessResponse = readinessResult.reason.body;
    }
  }

  return {
    api,
    postgresql: stateFromReadiness(readinessResponse, "postgresql"),
    redis: stateFromReadiness(readinessResponse, "redis"),
    readiness,
    checkedAt: new Date().toISOString(),
  };
}
