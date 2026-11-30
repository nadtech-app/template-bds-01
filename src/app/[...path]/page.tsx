import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageView from "@/components/sites/novasky/PageView";
import { pageFromSegments, routePaths } from "@/lib/content";
type Props = { params: Promise<{ path: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() { return routePaths.filter((path) => path !== "/").map((path) => ({ path: path.split("/").filter(Boolean) })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageFromSegments((await params).path);
  return page ? { title: page.title, description: page.description || undefined, openGraph: { title: page.title, description: page.description || undefined, images: page.image ? [page.image] : [] } } : {};
}
export default async function ContentRoute({ params }: Props) {
  const page = pageFromSegments((await params).path);
  if (!page) notFound();
  return <PageView page={page} />;
}
