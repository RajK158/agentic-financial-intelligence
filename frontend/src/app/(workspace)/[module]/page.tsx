import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModuleView } from "@/components/modules/module-view";
import { getModule, journeyModules } from "@/lib/modules";

export function generateStaticParams() {
  return journeyModules.map((moduleInfo) => ({ module: moduleInfo.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const { module: slug } = await params;
  const moduleInfo = getModule(slug);
  return moduleInfo ? { title: moduleInfo.name, description: moduleInfo.description } : {};
}

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module: slug } = await params;
  const moduleInfo = getModule(slug);
  if (!moduleInfo || moduleInfo.slug === "overview") notFound();
  return <ModuleView slug={moduleInfo.slug} />;
}
