
import { notFound } from "next/navigation";
import client from "../../../../tina/__generated__/client";
import CaseStudyPage from "./client-page";

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // Tina throws when the file doesn't exist — show the 404 page instead of a 500
  let res;
  try {
    res = await client.queries.caseStudy({
      relativePath: `${slug}.mdx`,
    });
  } catch {
    notFound();
  }

  return <CaseStudyPage {...res} />;
}
