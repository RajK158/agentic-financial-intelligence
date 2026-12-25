"use client";

import { useEffect, useRef, useState } from "react";

type ProvisioningStatus = "starting" | "provisioned" | "authentication_failed" | "database_unavailable" | "timed_out" | "network_error" | "provisioning_failed";

export default function UserProvisioningStatus() {
  const [status, setStatus] = useState<ProvisioningStatus>("starting");
  const started = useRef(false);

  async function provision() {
    setStatus("starting");
    try {
      const response = await fetch("/api/users/me/bootstrap", { method: "POST", cache: "no-store" });
      const result = await response.json() as { status?: ProvisioningStatus };
      setStatus(result.status ?? "provisioning_failed");
    } catch {
      setStatus("network_error");
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void provision();
  }, []);

  const message: Record<ProvisioningStatus, string> = {
    starting: "provisioning…",
    provisioned: "ready",
    authentication_failed: "authentication failed",
    database_unavailable: "database unavailable",
    timed_out: "request timed out",
    network_error: "network error",
    provisioning_failed: "provisioning failed",
  };

  return (
    <span>
      PostgreSQL user: {message[status]}
      {status !== "starting" && status !== "provisioned" && (
        <> <button type="button" onClick={() => void provision()} aria-label="Retry user provisioning">Retry</button></>
      )}
    </span>
  );
}
