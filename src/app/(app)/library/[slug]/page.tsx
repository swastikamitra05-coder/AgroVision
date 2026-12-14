import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DISEASES, diseaseBySlug } from "@/lib/data/diseases";
import { DiseaseDetail } from "@/components/library/DiseaseDetail";

export const dynamicParams = false;

export function generateStaticParams() {
  return DISEASES.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/library/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = diseaseBySlug(slug);
  return { title: d ? d.name.en : "Not found", description: d?.summary };
}

export default async function DiseasePage({ params }: PageProps<"/library/[slug]">) {
  const { slug } = await params;
  if (!diseaseBySlug(slug)) notFound();
  return <DiseaseDetail slug={slug} />;
}
