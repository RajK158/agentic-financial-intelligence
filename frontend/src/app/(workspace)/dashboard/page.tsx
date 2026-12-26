import type { Metadata } from "next";
import { OverviewView } from "@/components/overview/overview-view";

export const metadata: Metadata = {
  title: "Financial intelligence overview",
  description: "Your AFIP financial workspace overview.",
};

export default function DashboardPage() {
  return <OverviewView />;
}
