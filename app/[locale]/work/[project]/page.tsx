import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import WorkDetail from "@/components/sections/Work/WorkDetail";
import WorkZoom from "@/components/sections/Work/WorkZoom";
import type { WorkGroup } from "@/components/sections/Work/Work.types";
import { isPublicProject, projectKeys } from "@/lib/projectPages";
import StructuredData from "@/components/StructuredData";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; project: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projectKeys.map((project) => ({ project }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, project } = await params;
  if (!isPublicProject(project)) notFound();
  return pageMetadata(locale, project);
}

export default async function ProjectPage({ params }: Props) {
  const { locale, project } = await params;
  if (!isPublicProject(project)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Work");
  const groups: WorkGroup[] = t.raw("groups");
  const detail = groups.flatMap((group) => group.projects).find((item) => item.key === project);
  if (!detail) notFound();

  return (
    <>
      <StructuredData page={project} />
      <WorkDetail standalone={detail} />
      <WorkZoom />
    </>
  );
}
